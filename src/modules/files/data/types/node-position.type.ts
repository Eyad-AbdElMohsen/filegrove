/** Where a node goes in the tree. */
export interface NodePosition {
  treeOwnerId: string;
  /** Null at the drive root. */
  parentId: string | null;
  depth: number;
}
