import type { FileContent } from '../types/file-options.type.js';

export function toBlob(content: FileContent, mimeType?: string): Blob {
  if (!(content instanceof Blob)) {
    return new Blob([content], { type: mimeType });
  }

  return mimeType === undefined
    ? content
    : content.slice(0, content.size, mimeType);
}
