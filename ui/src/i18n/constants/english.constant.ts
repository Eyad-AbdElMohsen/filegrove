import type { Messages } from '../types/messages.type.js';

function countItems(count: number): string {
  return `${count.toLocaleString('en')} ${count === 1 ? 'item' : 'items'}`;
}

function countFiles(count: number): string {
  return `${count.toLocaleString('en')} ${count === 1 ? 'file' : 'files'}`;
}

function countPeople(count: number): string {
  return `${count.toLocaleString('en')} ${count === 1 ? 'person' : 'people'}`;
}

export const ENGLISH: Messages = {
  driveLabel: 'Files',
  loading: 'Loading…',
  retry: 'Try again',
  dismiss: 'Dismiss',
  close: 'Close',
  cancel: 'Cancel',
  create: 'Create',
  save: 'Save',
  showMore: 'Show more',
  sectionsLabel: 'Sections',
  openSections: 'Open sections',
  myFiles: 'My files',
  recent: 'Recent',
  sharedWithMe: 'Shared with me',
  starred: 'Starred',
  trash: 'Trash',
  storage: 'Storage',
  search: 'Search by name',
  clearSearch: 'Clear search',
  searchResults: (search) => `Results for “\u2068${search}\u2069”`,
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
  columnOfActions: 'Actions',
  me: 'Me',
  isStarred: 'Starred',
  emptyFolder: 'This folder is empty.',
  emptySections: {
    myFiles: 'You have no files yet.',
    recent: 'Files you upload, change or open appear here.',
    sharedWithMe: 'What others share with you appears here.',
    starred: 'Star an item to find it here.',
    trash: 'The trash is empty.',
    storage: 'You have no files yet.',
  },
  emptySearch: 'Nothing has this in its name.',
  actions: {
    open: 'Open',
    download: 'Download',
    star: 'Add star',
    unstar: 'Remove star',
    rename: 'Rename',
    replace: 'Replace content',
    move: 'Move',
    group: 'New folder with selection',
    trash: 'Move to trash',
    restore: 'Restore',
    delete: 'Delete forever',
    remove: 'Remove from my drive',
    leave: 'Remove my access',
  },
  actionsLabel: (name) => `Actions for ${name}`,
  itemCount: countItems,
  selectedCount: (count) => `${count.toLocaleString('en')} selected`,
  clearSelection: 'Clear selection',
  tooManySelected: (limit) =>
    `Select up to ${countItems(limit)} to change them.`,
  selectionActionsLabel: 'Actions for the selection',
  newFolder: 'New folder',
  nameNotAllowed: 'A name cannot have a slash, or be only one or two dots.',
  groupTitle: (count) => `New folder with ${countItems(count)}`,
  moveTitle: (count) => `Move ${countItems(count)}`,
  moveHere: 'Move here',
  noFolders: 'There are no folders here.',
  upload: 'Upload',
  uploadFiles: 'Files',
  uploadFolder: 'Folder',
  uploadsLabel: 'Uploads',
  uploadsRunning: (count) => `Uploading ${countFiles(count)}`,
  uploadsPaused: (count) => `${countFiles(count)} paused`,
  uploadsFailed: (count) => `${countFiles(count)} could not be uploaded`,
  uploadsDone: (count) => `${countFiles(count)} uploaded`,
  uploadStatuses: {
    waiting: 'Waiting',
    sending: 'Uploading',
    finishing: 'Finishing…',
    paused: 'Paused',
    done: 'Uploaded',
  },
  sentOf: (sent, total) => `${sent} of ${total}`,
  showUploads: 'Show uploads',
  hideUploads: 'Hide uploads',
  closeUploads: 'Close uploads',
  pauseAll: 'Pause all',
  resumeAll: 'Resume all',
  cancelAll: 'Cancel all',
  cancelUploadsTitle: 'Cancel all uploads?',
  cancelUploadsExplanation:
    'Files that are already uploaded stay. The others start from the beginning when you upload them again.',
  keepUploading: 'Keep uploading',
  pauseUpload: (name) => `Pause ${name}`,
  resumeUpload: (name) => `Resume ${name}`,
  retryUpload: (name) => `Try ${name} again`,
  cancelUpload: (name) => `Cancel ${name}`,
  replaceExplanation:
    'The item keeps its name, its place and the people it is shared with. The old content is deleted and cannot come back.',
  trashNote:
    'Items here still use your storage, and are deleted for good after a while.',
  deleteTitle: (count) => `Delete ${countItems(count)} forever?`,
  deleteExplanation:
    'This cannot be undone. Folders are deleted with what is inside. Only what others own goes back to their drives, together with everything in it.',
  remove: 'Remove',
  removeTitle: (count) => `Remove ${countItems(count)} from your drive?`,
  removeExplanation:
    'You do not own this, so it goes back to the drive of its owner and is not deleted.',
  removalEffect: (itemCount, userCount) =>
    userCount === 0
      ? `This removes ${countItems(itemCount)} in total. Nobody else loses access.`
      : `This removes ${countItems(itemCount)} in total, and ${countPeople(userCount)} can lose access.`,
  leaveTitle: 'Remove your access?',
  leaveExplanation:
    'Only someone who may share this can give you access again. If a folder above it is shared with you too, you can still open it from there.',
  usedOf: (used, limit) => `${used} of ${limit} used`,
  heldForUploads: (size) => `${size} more is held for unfinished uploads.`,
  storageNote:
    'These are the files you own, the largest first. Files in the trash and in the folders of others count too.',
  openUploads: 'Unfinished uploads',
  openUploadsExplanation:
    'They stopped before the end, or still run on another page or device. Cancel them to free their space.',
  chooseFile: 'Choose a file',
  preparingZips: (count) =>
    count === 1
      ? 'Preparing your zip file. The download starts by itself.'
      : `Preparing ${count.toLocaleString('en')} zip files. The downloads start by themselves.`,
  noPreview: 'This file cannot be shown here, but you can download it.',
  previousFile: 'Previous file',
  nextFile: 'Next file',
  networkFailed: 'No connection. Check your network and try again.',
  notFound: 'This item is gone, or you no longer have access to it.',
  tokenFailed: 'You could not be signed in. Reload the page.',
  userSuspended: 'Your account is suspended.',
  insufficientRole: 'You are not allowed to do this here.',
  movedIntoItself: 'A folder cannot be moved into itself.',
  differentDrives: 'Items cannot be moved to the drive of someone else.',
  differentFolders: 'The items must be in the same folder.',
  tooDeep: 'There are too many folders inside each other here.',
  inTrash: 'This is in the trash. Restore it first.',
  notInTrash: 'This is no longer in the trash.',
  parentInTrash: 'The folder of this item is in the trash. Restore it first.',
  inheritedRole: 'Your access comes from a folder above. Remove it there.',
  nameRefused: 'This name is not allowed.',
  quotaExceeded: 'There is not enough space for this.',
  fileTooLarge: 'This file is too large.',
  fileTypeNotAllowed: 'Files of this type are not allowed.',
  fileChanged: 'The file on your computer has changed. Upload it again.',
  changedMeanwhile: 'Someone else changed this meanwhile. Look at it again.',
  uploadLost: 'The upload was interrupted for too long. Try again.',
  zipFailed: 'The zip file could not be built. Try again.',
  tooManyDownloads: 'Wait until your other zip files are ready.',
  tooManyItems: 'These are too many files for one download. Select fewer.',
  somethingFailed: 'Something went wrong. Try again.',
};
