import type { Section } from '../../../types/filegrove-location.type.js';

/** Every key of the drive is here, so a change can find what it makes stale. */
export const DRIVE_QUERY_KEYS = {
  currentUser: ['current-user'],
  nodes: ['nodes'],
  nodeLists: ['nodes', 'list'],
  sectionNodes: (section: Section) => ['nodes', 'list', 'section', section],
  folderNodes: (folderId: string) => ['nodes', 'list', 'folder', folderId],
  foundNodes: (search: string) => ['nodes', 'list', 'search', search],
  nodeDetails: (nodeId: string) => ['nodes', 'details', nodeId],
} as const;
