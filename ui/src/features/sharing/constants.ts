/** They start like the keys of items, so every change loads them again too. */
export const SHARING_QUERY_KEYS = {
  members: (nodeId: string) => ['nodes', 'members', nodeId],
  linkAccess: (nodeId: string) => ['nodes', 'link-access', nodeId],
  shareLinks: (nodeId: string) => ['nodes', 'share-links', nodeId],
} as const;
