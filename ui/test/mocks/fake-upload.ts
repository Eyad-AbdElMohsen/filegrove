import type { Node, UploadRunOptions } from '@filegrove/sdk';
import { vi } from 'vitest';
import type { FileUpload } from '../../src/features/uploads/types/new-upload.type.js';

/** An upload of the SDK that a test moves on by hand. */
export class FakeUpload implements FileUpload {
  id: string | null = null;

  runCount = 0;

  readonly cancel = vi.fn(() => Promise.resolve());

  private options: UploadRunOptions = {};

  private resolve: (node: Node) => void = () => undefined;

  private reject: (error: Error) => void = () => undefined;

  constructor(
    readonly name: string,
    readonly parentId: string | null,
    private readonly totalBytes: number,
  ) {}

  /** Like the real one, a run ends when its signal is aborted. */
  run(options: UploadRunOptions = {}): Promise<Node> {
    this.runCount += 1;
    this.id = 'upload';
    this.options = options;

    return new Promise((resolve, reject) => {
      options.signal?.throwIfAborted();
      options.signal?.addEventListener('abort', () => {
        reject(new DOMException('', 'AbortError'));
      });
      this.resolve = resolve;
      this.reject = reject;
    });
  }

  send(sentBytes: number): void {
    this.options.onProgress?.({ sentBytes, totalBytes: this.totalBytes });
  }

  complete(): void {
    this.resolve({ id: 'new-file' } as Node);
  }

  fail(error: Error): void {
    this.reject(error);
  }
}
