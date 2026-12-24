import type { Upload } from '../entities/upload.entity.js';

/** What the caller decides about an upload. Storage decides the rest. */
export type NewUpload = Pick<
  Upload,
  | 'userId'
  | 'payerId'
  | 'parentId'
  | 'replacedFileId'
  | 'fileName'
  | 'mimeType'
  | 'sizeBytes'
  | 'requestId'
>;
