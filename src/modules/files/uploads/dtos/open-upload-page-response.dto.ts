import type { UploadPage } from '../types/upload-page.type.js';
import { OpenUploadResponseDto } from './open-upload-response.dto.js';

export class OpenUploadPageResponseDto {
  items: OpenUploadResponseDto[];

  /** Send it as `cursor` to get the next page. Null on the last page. */
  nextCursor: string | null;

  static fromPage({
    uploads,
    nextCursor,
  }: UploadPage): OpenUploadPageResponseDto {
    return {
      items: uploads.map((upload) => OpenUploadResponseDto.fromUpload(upload)),
      nextCursor,
    };
  }
}
