export interface NodeLocation {
  treeOwnerId: string;
  /** Null at the drive root. */
  parentId: string | null;
}
