import type { PreviewFile } from './preview-file.type.js';

/** The files to go through, as they were when the user opened one. */
export interface OpenPreview {
  files: PreviewFile[];
  firstFileId: string;
}
