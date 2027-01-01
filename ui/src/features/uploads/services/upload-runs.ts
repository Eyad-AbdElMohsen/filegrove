import { MAX_UPLOADS_AT_ONCE } from '../constants.js';
import { canRetryUpload } from '../utils/can-retry-upload.js';
import type { ReservedUploads } from './reserved-uploads.js';
import type { UploadList } from './upload-list.js';

/** An upload at work. */
type UploadRun = {
  controller: AbortController;

  /** Never fails. */
  ended: Promise<void>;
};

/** Sends the waiting uploads of the list, a few at a time. */
export class UploadRuns {
  /** One that was stopped stays until it has ended. */
  private readonly runs = new Map<string, UploadRun>();

  constructor(
    private readonly list: UploadList,
    private readonly uploads: ReservedUploads,
    private readonly onFailure: (error: Error) => void,
  ) {}

  has(id: string): boolean {
    return this.runs.has(id);
  }

  startWaiting(): void {
    const freeCount = MAX_UPLOADS_AT_ONCE - this.runs.size;

    this.list
      .getItems()
      .filter(({ id, status }) => status === 'waiting' && !this.has(id))
      .slice(0, freeCount)
      .forEach(({ id }) => {
        this.start(id);
      });
  }

  /** Does nothing for an upload that is not at work. */
  stop(id: string): void {
    this.runs.get(id)?.controller.abort();
  }

  async waitForEnds(): Promise<void> {
    await Promise.all(Array.from(this.runs.values(), ({ ended }) => ended));
  }

  private start(id: string): void {
    const controller = new AbortController();
    const ended = this.run(id, controller.signal).finally(() => {
      this.runs.delete(id);

      if (!this.list.get(id)) {
        this.uploads.discard(id);
      }

      this.startWaiting();
    });

    this.runs.set(id, { controller, ended });
  }

  private async run(id: string, signal: AbortSignal): Promise<void> {
    this.list.update(id, { status: 'sending' });

    try {
      await this.uploads.get(id)?.run({
        signal,
        onProgress: (progress) => {
          this.list.showProgress(id, progress, signal.aborted);
        },
      });
      this.uploads.finish(id);
      this.list.update(id, { status: 'done' });
    } catch (error) {
      if (!signal.aborted) {
        this.fail(id, error as Error);
      }
    }
  }

  private fail(id: string, error: Error): void {
    this.list.update(id, { status: 'failed', error });

    if (!canRetryUpload(error)) {
      this.uploads.discard(id);
    }

    this.onFailure(error);
  }
}
