import type { Messages } from '../types/messages.type.js';

export const ENGLISH: Messages = {
  driveLabel: 'Files',
  loading: 'Loading…',
  retry: 'Try again',
  myFiles: 'My files',
  folder: 'Folder',
  breadcrumbsLabel: 'Path',
  retryPath: 'Load the path again',
  itemsLabel: 'Items',
  columns: {
    name: 'Name',
    owner: 'Owner',
    updatedAt: 'Last change',
    size: 'Size',
  },
  me: 'Me',
  emptyFolder: 'This folder is empty.',
  selectedCount: (count) => `${count.toLocaleString('en')} selected`,
  clearSelection: 'Clear selection',
  networkFailed: 'No connection. Check your network and try again.',
  notFound: 'This item is gone, or you no longer have access to it.',
  tokenFailed: 'You could not be signed in. Reload the page.',
  userSuspended: 'Your account is suspended.',
  somethingFailed: 'Something went wrong. Try again.',
};
