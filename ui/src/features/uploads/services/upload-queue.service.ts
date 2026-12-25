import type { DriveClient, UploadProgress } from '@filegrove/sdk';
import { MAX_UPLOADS_AT_ONCE } from '../constants/upload.constant.js';
import type { ChosenFiles } from '../types/chosen-files.type.js';
import type { NewUpload } from '../types/new-upload.type.js';
import type { UploadItem } from '../types/upload-item.type.js';
import type { UploadRun } from '../types/upload-run.type.js';
import { canRetryUpload } from '../utilities/can-retry-upload.utility.js';
import { isNetworkFailure } from '../utilities/is-network-failure.utility.js';
import { FileUploadService } from './file-upload.service.js';
import { FolderCreationService } from './folder-creation.service.js';
import { planUploads } from './plan-uploads.service.js';
import { UploadListService } from './upload-list.service.js';

/** Uploads files a few at a time, wherever the user goes in the drive. */
export class UploadQueueService {
  readonly list = new UploadListService();

  private readonly uploads = new Map<string, FileUploadService>();

  /** The uploads at work. One that was stopped stays until it has ended. */
  private readonly runs = new Map<string, UploadRun>();

  /** Frees the space of what was canceled. */
  private readonly discards = new Set<Promise<void>>();

  private isOpen = false;

  constructor(
    private readonly drive: DriveClient,
    /** The drive has more space again. Its client tells the other changes. */
    private readonly onDiscard: () => void,
    private readonly onFailure: (error: Error) => void,
  ) {}

  /** Takes files until `close`. */
  open(): void {
    this.isOpen = true;
  }

  /**
   * Stops everything, and frees the space of what is not done. The client has to
   * stay open until this is over.
   */
  async close(): Promise<void> {
    this.isOpen = false;
    this.removeAll();
    await Promise.all(Array.from(this.runs.values(), ({ ended }) => ended));
    await Promise.all(this.discards);
  }

  /** Whether an upload of core is on the list of this queue. */
  hasUpload(uploadId: string): boolean {
    const items = this.list.getItems();

    return items.some(({ id }) => this.uploads.get(id)?.uploadId === uploadId);
  }

  /** Fails when an empty folder cannot be created. */
  async addFiles(
    { emptyFolderPaths, files }: ChosenFiles,
    folderId: string | null,
  ): Promise<void> {
    // Reading a large folder can take longer than the drive is on the page.
    if (!this.isOpen) {
      return;
    }

    const folders = new FolderCreationService(this.drive, folderId);

    this.add(planUploads(this.drive, files, folders));
    await Promise.all(
      emptyFolderPaths.map((path) => folders.getFolderId(path)),
    );
  }

  /** The item keeps its name. `contentId` is the content that the user saw. */
  replaceContent(
    file: File,
    node: { contentId: string; id: string; name: string },
  ): void {
    const { contentId, id, name } = node;

    this.add([
      {
        fileName: name,
        sizeBytes: file.size,
        prepare: () =>
          Promise.resolve(
            this.drive.files.createReplacement(id, file, { contentId }),
          ),
      },
    ]);
  }

  pause(id: string): void {
    const status = this.list.get(id)?.status;

    if (status === 'waiting' || status === 'sending') {
      this.list.update(id, { status: 'paused' });
      this.runs.get(id)?.controller.abort();
    }
  }

  /** Goes on with an upload that is paused or has failed. */
  resume(id: string): void {
    const status = this.list.get(id)?.status;

    if (status === 'paused' || status === 'failed') {
      this.list.update(id, { status: 'waiting', error: null });
      this.runWaiting();
    }
  }

  /** Also takes an upload that is done off the list. */
  remove(id: string): void {
    this.list.remove(id);
    this.runs.get(id)?.controller.abort();

    // A run that was stopped frees the space itself when it has ended.
    if (!this.runs.has(id)) {
      this.discard(id);
    }
  }

  pauseAll(): void {
    this.forEach(({ id }) => {
      this.pause(id);
    });
  }

  resumeAll(): void {
    this.forEach(({ id, status }) => {
      if (status === 'paused') {
        this.resume(id);
      }
    });
  }

  /** What is already on its way into the drive cannot be stopped. */
  cancelUnfinished(): void {
    this.forEach(({ id, status }) => {
      if (status !== 'done' && status !== 'failed' && status !== 'finishing') {
        this.remove(id);
      }
    });
  }

  removeAll(): void {
    this.forEach(({ id }) => {
      this.remove(id);
    });
  }

  resumeDisconnected(): void {
    this.forEach(({ error, id }) => {
      if (isNetworkFailure(error)) {
        this.resume(id);
      }
    });

    // What was canceled meanwhile still keeps its space.
    for (const id of this.uploads.keys()) {
      if (!this.list.get(id) && !this.runs.has(id)) {
        this.discard(id);
      }
    }
  }

  private forEach(work: (item: UploadItem) => void): void {
    this.list.getItems().forEach(work);
  }

  private add(newUploads: NewUpload[]): void {
    const ids = this.list.add(
      newUploads.map(({ fileName, sizeBytes }) => ({ fileName, sizeBytes })),
    );

    newUploads.forEach(({ prepare }, index) => {
      this.uploads.set(ids[index] ?? '', new FileUploadService(prepare));
    });
    this.runWaiting();
  }

  private runWaiting(): void {
    const freeCount = MAX_UPLOADS_AT_ONCE - this.runs.size;

    this.list
      .getItems()
      .filter(({ id, status }) => status === 'waiting' && !this.runs.has(id))
      .slice(0, freeCount)
      .forEach(({ id }) => {
        this.start(id);
      });
  }

  private start(id: string): void {
    const controller = new AbortController();
    const ended = this.run(id, controller.signal).finally(() => {
      this.runs.delete(id);

      if (!this.list.get(id)) {
        this.discard(id);
      }

      this.runWaiting();
    });

    this.runs.set(id, { controller, ended });
  }

  private async run(id: string, signal: AbortSignal): Promise<void> {
    this.list.update(id, { status: 'sending' });

    try {
      await this.uploads.get(id)?.run({
        signal,
        onProgress: (progress) => {
          this.showProgress(id, signal, progress);
        },
      });
      this.uploads.delete(id);
      this.list.update(id, { status: 'done' });
    } catch (error) {
      if (!signal.aborted) {
        this.fail(id, error as Error);
      }
    }
  }

  private showProgress(
    id: string,
    signal: AbortSignal,
    { sentBytes, totalBytes }: UploadProgress,
  ): void {
    this.list.update(id, {
      sentBytes,
      // One that was paused stays so.
      ...(!signal.aborted && {
        status: sentBytes === totalBytes ? 'finishing' : 'sending',
      }),
    });
  }

  private fail(id: string, error: Error): void {
    this.list.update(id, { status: 'failed', error });

    if (!canRetryUpload(error)) {
      this.discard(id);
    }

    this.onFailure(error);
  }

  private discard(id: string): void {
    const discard = this.freeSpace(id).finally(() => {
      this.discards.delete(discard);
    });

    this.discards.add(discard);
  }

  private async freeSpace(id: string): Promise<void> {
    try {
      await this.uploads.get(id)?.cancel();

      if (this.uploads.delete(id)) {
        this.onDiscard();
      }
    } catch {
      // `resumeDisconnected` tries again.
    }
  }
}
