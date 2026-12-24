import type { StoredFilePage } from '../types/stored-file.type.js';
import { StoredFileResponseDto } from './stored-file-response.dto.js';

export class StoredFilePageResponseDto {
  items: StoredFileResponseDto[];

  /** Send it as `cursor` to get the next page. Null on the last page. */
  nextCursor: string | null;

  static fromPage({
    files,
    nextCursor,
  }: StoredFilePage): StoredFilePageResponseDto {
    return {
      items: files.map((file) => StoredFileResponseDto.fromFile(file)),
      nextCursor,
    };
  }
}
