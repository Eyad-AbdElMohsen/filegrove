/** Every key of the drive is here, so a change can find what it makes stale. */
export const DRIVE_QUERY_KEYS = {
  currentUser: ['current-user'],
  folderNodes: (folderId: string | null) => ['nodes', 'list', folderId],
  nodeDetails: (nodeId: string) => ['nodes', 'details', nodeId],
} as const;
