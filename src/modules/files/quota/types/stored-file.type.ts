import type { Node } from '../../data/entities/node.entity.js';

export interface StoredFile {
  node: Node;
  /** Null at the drive root, and when the user may not see the folder. */
  folderName: string | null;
  isInOwnDrive: boolean;
  isInTrash: boolean;
}

export interface StoredFilePage {
  files: StoredFile[];
  nextCursor: string | null;
}
