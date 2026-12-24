import type { NodeColumn } from '../../features/drive/types/node-column.type.js';

export type Locale = 'en' | 'ar';

/** Every text of the user interface. */
export interface Messages {
  driveLabel: string;
  loading: string;
  retry: string;
  myFiles: string;
  folder: string;
  breadcrumbsLabel: string;
  retryPath: string;
  itemsLabel: string;
  columns: Record<NodeColumn, string>;
  me: string;
  emptyFolder: string;
  selectedCount: (count: number) => string;
  clearSelection: string;
  networkFailed: string;
  notFound: string;
  tokenFailed: string;
  userSuspended: string;
  somethingFailed: string;
}
