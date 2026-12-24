import type { SignedPart } from '../../../storage/types/storage-part.type.js';

export class SignedPartResponseDto {
  partNumber: number;

  /** Send exactly this many bytes. */
  sizeBytes: number;

  /** Send the part here with PUT, within an hour. It needs no token. */
  url: string;

  static fromPart(part: SignedPart): SignedPartResponseDto {
    return {
      partNumber: part.partNumber,
      sizeBytes: part.sizeBytes,
      url: part.url,
    };
  }
}
