import type { Schemas } from '../../../api/types/api-client.type.js';

/** The files to go through, as they were when the user opened one. */
export interface OpenPreview {
  files: Schemas['NodeViewResponseDto'][];
  firstFileId: string;
}
