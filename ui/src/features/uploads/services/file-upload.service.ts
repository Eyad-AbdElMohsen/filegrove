import type { UploadRunOptions } from '@filegrove/sdk';
import type { FileUpload, NewUpload } from '../types/new-upload.type.js';

/** One upload of the queue, which is created when its turn comes. */
export class FileUploadService {
  private upload: FileUpload | null = null;

  constructor(private readonly prepare: NewUpload['prepare']) {}

  /** The id at core. Null before the start and after the end. */
  get uploadId(): string | null {
    return this.upload?.id ?? null;
  }

  /** Starts, or goes on after the last part that was sent. */
  async run(options: UploadRunOptions): Promise<void> {
    this.upload ??= await this.prepare();
    await this.upload.run(options);
  }

  /** Frees the space that core keeps for the file. Can be tried again. */
  async cancel(): Promise<void> {
    await this.upload?.cancel();
  }
}
