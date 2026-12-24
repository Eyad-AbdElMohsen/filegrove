import type { NodeView } from '../../nodes/types/node-view.type.js';

export interface StoredFile {
  view: NodeView;
  /** Null at the drive root, and when the user may not see the folder. */
  folderName: string | null;
}

export interface StoredFilePage {
  files: StoredFile[];
  nextCursor: string | null;
}
