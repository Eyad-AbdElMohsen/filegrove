import type { UploadWithParts } from '../types/upload-with-parts.type.js';
import { countParts } from '../utilities/count-parts.utility.js';
import { SignedPartResponseDto } from './signed-part-response.dto.js';

export class UploadResponseDto {
  id: string;

  /** Cut the file into parts of this size. The last one can be smaller. */
  partSizeBytes: number;

  partCount: number;

  /** Finish the upload before this time. */
  expiresAt: Date;

  /** The first 100 parts. Ask for the URLs of the others when you need them. */
  parts: SignedPartResponseDto[];

  static fromUpload({ upload, parts }: UploadWithParts): UploadResponseDto {
    return {
      id: upload.id,
      partSizeBytes: upload.partSizeBytes,
      partCount: countParts(upload.sizeBytes, upload.partSizeBytes),
      expiresAt: upload.expiresAt,
      parts: parts.map((part) => SignedPartResponseDto.fromPart(part)),
    };
  }
}
