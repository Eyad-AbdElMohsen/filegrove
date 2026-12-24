import type { Upload } from '../entities/upload.entity.js';

export interface UploadPage {
  uploads: Upload[];
  nextCursor: string | null;
}
