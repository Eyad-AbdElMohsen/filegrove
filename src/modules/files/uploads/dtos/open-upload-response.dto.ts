import type { Upload } from '../entities/upload.entity.js';

export class OpenUploadResponseDto {
  id: string;

  fileName: string;

  sizeBytes: number;

  createdAt: Date;

  /** The upload ends by itself then, and its space is free again. */
  expiresAt: Date;

  static fromUpload({
    id,
    fileName,
    sizeBytes,
    createdAt,
    expiresAt,
  }: Upload): OpenUploadResponseDto {
    return { id, fileName, sizeBytes, createdAt, expiresAt };
  }
}
