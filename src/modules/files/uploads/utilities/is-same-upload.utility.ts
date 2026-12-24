import type { NewUpload } from '../types/new-upload.type.js';

/** Also compares who pays: a file can get a new owner between two requests. */
export function isSameUpload(first: NewUpload, second: NewUpload): boolean {
  // The name of a replaced file comes from the item, which can be renamed.
  const hasSameName =
    first.replacedFileId !== null || first.fileName === second.fileName;

  return (
    hasSameName &&
    first.payerId === second.payerId &&
    first.parentId === second.parentId &&
    first.replacedFileId === second.replacedFileId &&
    first.mimeType === second.mimeType &&
    first.sizeBytes === second.sizeBytes
  );
}
