import type { NodeAction } from '../../features/drive/types/node-action.type.js';
import type { NodeColumn } from '../../features/drive/types/node-column.type.js';
import type { Section } from '../../types/filegrove-location.type.js';

export type Locale = 'en' | 'ar';

/** Every text of the user interface. */
export interface Messages extends Record<Section, string> {
  driveLabel: string;
  loading: string;
  retry: string;
  dismiss: string;
  sectionsLabel: string;
  openSections: string;
  search: string;
  clearSearch: string;

  /** Isolate the text, because it can be in the other direction. */
  searchResults: (search: string) => string;
  folder: string;
  breadcrumbsLabel: string;
  retryPath: string;
  itemsLabel: string;
  columns: Record<NodeColumn, string>;
  columnOfActions: string;
  me: string;
  isStarred: string;
  emptyFolder: string;
  emptySections: Record<Section, string>;
  emptySearch: string;
  actions: Record<NodeAction, string>;
  actionsLabel: (name: string) => string;
  selectedCount: (count: number) => string;
  clearSelection: string;
  networkFailed: string;
  notFound: string;
  tokenFailed: string;
  userSuspended: string;
  somethingFailed: string;
}
