import type { FileUrl } from '../types/file-url.type.js';

export class FileUrlResponseDto {
  /** Opens the file in storage without a token, so keep it private. */
  url: string;

  expiresAt: Date;

  static fromFileUrl({ url, expiresAt }: FileUrl): FileUrlResponseDto {
    return { url, expiresAt };
  }
}
