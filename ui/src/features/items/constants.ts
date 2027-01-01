import type { Section } from '../../shared/types.js';

/** Every key of the items is here, so a change can find what it makes stale. */
export const DRIVE_QUERY_KEYS = {
  nodes: ['nodes'],
  nodeLists: ['nodes', 'list'],
  sectionNodes: (section: Section) => ['nodes', 'list', 'section', section],
  folderNodes: (folderId: string) => ['nodes', 'list', 'folder', folderId],
  foundNodes: (search: string) => ['nodes', 'list', 'search', search],
  nodeDetails: (nodeId: string) => ['nodes', 'details', nodeId],
} as const;

/** Core takes no more items than this in one request. */
export const MAX_ITEMS_PER_CHANGE = 1000;
