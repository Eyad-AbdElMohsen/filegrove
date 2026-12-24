import type { SignedPart } from '../../../storage/types/storage-part.type.js';
import type { Upload } from '../entities/upload.entity.js';

export interface UploadWithParts {
  upload: Upload;
  parts: SignedPart[];
}
