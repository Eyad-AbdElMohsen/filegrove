import type { NodeAction } from '../../features/drive/types/node-action.type.js';
import type { NodeColumn } from '../../features/drive/types/node-column.type.js';
import type { UploadStatus } from '../../features/uploads/types/upload-item.type.js';
import type { Section } from '../../types/filegrove-location.type.js';

export type Locale = 'en' | 'ar';

/** Every text of the user interface. */
export interface Messages extends Record<Section, string> {
  driveLabel: string;
  loading: string;
  retry: string;
  dismiss: string;
  close: string;
  cancel: string;
  create: string;
  save: string;
  showMore: string;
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
  itemCount: (count: number) => string;
  selectedCount: (count: number) => string;
  clearSelection: string;
  tooManySelected: (limit: number) => string;
  selectionActionsLabel: string;
  newFolder: string;
  nameNotAllowed: string;
  groupTitle: (count: number) => string;
  moveTitle: (count: number) => string;
  moveHere: string;
  noFolders: string;
  upload: string;
  uploadFiles: string;
  uploadFolder: string;
  uploadsLabel: string;
  uploadsRunning: (count: number) => string;
  uploadsPaused: (count: number) => string;
  uploadsFailed: (count: number) => string;
  uploadsDone: (count: number) => string;
  uploadStatuses: Record<Exclude<UploadStatus, 'failed'>, string>;
  sentOf: (sent: string, total: string) => string;
  showUploads: string;
  hideUploads: string;
  closeUploads: string;
  pauseAll: string;
  resumeAll: string;
  cancelAll: string;
  cancelUploadsTitle: string;
  cancelUploadsExplanation: string;
  keepUploading: string;

  /** The names of these buttons have the file, for screen readers. */
  pauseUpload: (name: string) => string;
  resumeUpload: (name: string) => string;
  retryUpload: (name: string) => string;
  cancelUpload: (name: string) => string;
  replaceExplanation: string;
  chooseFile: string;

  /** Core decides how long items stay, so do not name a number of days. */
  trashNote: string;
  deleteTitle: (count: number) => string;
  deleteExplanation: string;
  remove: string;
  removeTitle: (count: number) => string;
  removeExplanation: string;
  removalEffect: (itemCount: number, userCount: number) => string;
  leaveTitle: string;
  leaveExplanation: string;
  usedOf: (used: string, limit: string) => string;
  heldForUploads: (size: string) => string;
  storageNote: string;
  openUploads: string;
  openUploadsExplanation: string;
  preparingZips: (count: number) => string;
  noPreview: string;
  previousFile: string;
  nextFile: string;
  networkFailed: string;
  notFound: string;
  tokenFailed: string;
  userSuspended: string;
  insufficientRole: string;
  movedIntoItself: string;
  differentDrives: string;
  differentFolders: string;
  tooDeep: string;
  inTrash: string;
  notInTrash: string;
  parentInTrash: string;
  inheritedRole: string;
  nameRefused: string;
  quotaExceeded: string;
  fileTooLarge: string;
  fileTypeNotAllowed: string;
  fileChanged: string;
  changedMeanwhile: string;
  uploadLost: string;
  zipFailed: string;
  tooManyDownloads: string;
  tooManyItems: string;
  somethingFailed: string;
}

/** The texts that explain a failure. */
export type ErrorMessageKey =
  | 'networkFailed'
  | 'notFound'
  | 'tokenFailed'
  | 'userSuspended'
  | 'insufficientRole'
  | 'movedIntoItself'
  | 'differentDrives'
  | 'differentFolders'
  | 'tooDeep'
  | 'inTrash'
  | 'notInTrash'
  | 'parentInTrash'
  | 'inheritedRole'
  | 'nameRefused'
  | 'quotaExceeded'
  | 'fileTooLarge'
  | 'fileTypeNotAllowed'
  | 'fileChanged'
  | 'changedMeanwhile'
  | 'uploadLost'
  | 'zipFailed'
  | 'tooManyDownloads'
  | 'tooManyItems'
  | 'noPreview'
  | 'somethingFailed';
