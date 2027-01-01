/** What core allows for a share link. */
export const PASSWORD_LENGTH = { min: 4, max: 128 };

/** They start like the keys of items, so every change loads them again too. */
export const SHARE_LINK_QUERY_KEYS = {
  shareLinks: (nodeId: string) => ['nodes', 'share-links', nodeId],
} as const;
