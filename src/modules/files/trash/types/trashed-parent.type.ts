export interface TrashedParent {
  nodeId: string;
  /** The folder in trash above the node. */
  folderId: string;
  /** The owner of that folder. */
  ownerId: string;
}
