import type { DriveClient } from '@filegrove/sdk';
import type { ChosenFiles, NewUpload } from '../types.js';
import { isNetworkFailure } from '../utils/is-network-failure.js';
import { FolderCreation } from './folder-creation.js';
import { planUploads } from './plan-uploads.js';
import { QueuedUpload } from './queued-upload.js';
import { ReservedUploads } from './reserved-uploads.js';
import { UploadList } from './upload-list.js';
import { UploadRuns } from './upload-runs.js';

/** Uploads files a few at a time, wherever the user goes in the drive. */
export class UploadQueue {
  readonly list = new UploadList();

  private readonly uploads: ReservedUploads;

  private readonly runs: UploadRuns;

  private isOpen = false;

  constructor(
    private readonly drive: DriveClient,
    /** The drive has more space again. Its client tells the other changes. */
    onDiscard: () => void,
    private readonly onFailure: (error: Error) => void,
  ) {
    this.uploads = new ReservedUploads(onDiscard);
    this.runs = new UploadRuns(this.list, this.uploads, onFailure);
  }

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
    await this.runs.waitForEnds();
    await this.uploads.waitForDiscards();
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

    const folders = new FolderCreation(this.drive, folderId);

    this.add(planUploads(this.drive, files, folders));

    try {
      await folders.createAll(emptyFolderPaths);
    } catch (error) {
      this.onFailure(error as Error);
      throw error;
    }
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
      this.runs.stop(id);
    }
  }

  /** Goes on with an upload that is paused or has failed. */
  resume(id: string): void {
    const status = this.list.get(id)?.status;

    if (status === 'paused' || status === 'failed') {
      this.list.update(id, { status: 'waiting', error: null });
      this.runs.startWaiting();
    }
  }

  /** Also takes an upload that is done off the list. */
  remove(id: string): void {
    this.list.remove(id);
    this.runs.stop(id);

    // A run that was stopped frees the space itself when it has ended.
    if (!this.runs.has(id)) {
      this.uploads.discard(id);
    }
  }

  pauseAll(): void {
    this.list.getItems().forEach(({ id }) => {
      this.pause(id);
    });
  }

  resumeAll(): void {
    this.list.getItems().forEach(({ id, status }) => {
      if (status === 'paused') {
        this.resume(id);
      }
    });
  }

  /** What is already on its way into the drive cannot be stopped. */
  cancelUnfinished(): void {
    this.list.getItems().forEach(({ id, status }) => {
      if (status !== 'done' && status !== 'failed' && status !== 'finishing') {
        this.remove(id);
      }
    });
  }

  removeAll(): void {
    this.list.getItems().forEach(({ id }) => {
      this.remove(id);
    });
  }

  resumeDisconnected(): void {
    this.list.getItems().forEach(({ error, id }) => {
      if (isNetworkFailure(error)) {
        this.resume(id);
      }
    });

    // What was canceled meanwhile still keeps its space.
    for (const id of this.uploads.getIds()) {
      if (!this.list.get(id) && !this.runs.has(id)) {
        this.uploads.discard(id);
      }
    }
  }

  private add(newUploads: NewUpload[]): void {
    const ids = this.list.add(
      newUploads.map(({ fileName, sizeBytes }) => ({ fileName, sizeBytes })),
    );

    newUploads.forEach(({ prepare }, index) => {
      this.uploads.add(ids[index] ?? '', new QueuedUpload(prepare));
    });
    this.runs.startWaiting();
  }
}
