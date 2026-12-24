import type { SignedPart } from '../../../storage/types/storage-part.type.js';
import { SignedPartResponseDto } from './signed-part-response.dto.js';

export class SignedPartListResponseDto {
  parts: SignedPartResponseDto[];

  static fromParts(parts: SignedPart[]): SignedPartListResponseDto {
    return { parts: parts.map((part) => SignedPartResponseDto.fromPart(part)) };
  }
}
