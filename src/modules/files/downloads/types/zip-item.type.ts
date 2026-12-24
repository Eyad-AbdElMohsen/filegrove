import type { NamedNode } from '../../data/types/named-node.type.js';

/** A row of the tree that goes into a zip. */
export interface ZipItem extends NamedNode {
  id: string;
  /** Null for the items the user picked. */
  parentId: string | null;
  /** Null for folders, like the size. */
  fileId: string | null;
  sizeBytes: number | null;
  updatedAt: Date;
}
