import type { FileUploadService } from './file-upload.service.js';

/** The uploads that can still keep space in core, by their id on the list. */
export class ReservedUploadsService {
  private readonly uploads = new Map<string, FileUploadService>();

  /** What is being canceled right now. */
  private readonly discards = new Set<Promise<void>>();

  constructor(private readonly onDiscard: () => void) {}

  get(id: string): FileUploadService | undefined {
    return this.uploads.get(id);
  }

  getIds(): string[] {
    return [...this.uploads.keys()];
  }

  add(id: string, upload: FileUploadService): void {
    this.uploads.set(id, upload);
  }

  /** Its file is in the drive. */
  finish(id: string): void {
    this.uploads.delete(id);
  }

  /** Cancels an upload. When that fails, it stays, for another try. */
  discard(id: string): void {
    const discard = this.freeSpace(id).finally(() => {
      this.discards.delete(discard);
    });

    this.discards.add(discard);
  }

  async waitForDiscards(): Promise<void> {
    await Promise.all(this.discards);
  }

  private async freeSpace(id: string): Promise<void> {
    try {
      await this.uploads.get(id)?.cancel();
    } catch {
      return;
    }

    if (this.uploads.delete(id)) {
      this.onDiscard();
    }
  }
}
