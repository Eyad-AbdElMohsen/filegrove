import type { CallOptions } from '../../api/types/page.type.js';

/** `Uint8Array` includes the `Buffer` of Node.js. */
export type FileContent = Blob | Uint8Array<ArrayBuffer>;

export interface FileUrlOptions extends CallOptions {
  /**
   * `inline` shows it in the browser instead of saving it. Works for images,
   * audio, video, PDF and plain text.
   */
  disposition?: 'attachment' | 'inline';
}
