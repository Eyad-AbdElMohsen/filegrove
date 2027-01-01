import type {
  KindFilter,
  NodeAction,
  NodeColumn,
  Section,
  ShortcutName,
  UploadStatus,
} from '../shared/types.js';

export type Locale = 'en' | 'ar';

/** Every text of the user interface. */
export type Messages = {
  driveLabel: string;
  loading: string;
  retry: string;
  dismiss: string;
  close: string;
  cancel: string;
  create: string;
  save: string;
  showMore: string;
  useDarkMode: string;
  useLightMode: string;
  showShortcuts: string;
  shortcutsTitle: string;
  shortcuts: Record<ShortcutName, string>;
  sortLabel: string;

  /** Core orders each section in a way that fits it. */
  usualOrder: string;
  sortDirection: string;
  ascending: string;
  descending: string;
  filterLabel: string;
  filters: Record<KindFilter, string>;
  emptyFilter: string;
  folders: string;

  /** For the button that opens a folder of the tree. */
  foldersIn: (name: string) => string;
  quickAction: (action: string, name: string) => string;
  detailsOf: (name: string) => string;
  closeDetails: string;
  type: string;
  contents: string;
  createdAt: string;
  location: string;
  manageAccess: string;
  quickActionsColumn: string;
  viewLabel: string;
  listView: string;
  gridView: string;
  sectionsLabel: string;
  openSections: string;
  search: string;
  startSearch: string;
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
  itemsShown: (count: number) => string;
  actions: Record<NodeAction, string>;
  actionsLabel: (name: string) => string;
  itemCount: (count: number) => string;
  selectedCount: (count: number) => string;
  clearSelection: string;
  tooManySelected: (limit: number) => string;
  selectionActionsLabel: string;
  placeActionsLabel: string;
  selectAll: string;
  trashedCount: (count: number) => string;
  undo: string;
  cutCount: (count: number) => string;
  paste: string;
  pasteHere: string;
  linkCopied: string;
  newFolder: string;
  nameNotAllowed: string;
  groupTitle: (count: number) => string;
  moveTitle: (count: number) => string;
  moveHere: string;
  noFolders: string;
  upload: string;
  uploadFiles: string;
  uploadFolder: string;
  uploadFilesHere: string;
  uploadFolderHere: string;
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
  done: string;
  offerTitle: (name: string) => string;
  newOwner: string;
  chooseSomeoneElse: string;
  offerExplanation: string;
  offerFolderNote: string;
  sendOffer: string;
  acceptTitle: (name: string) => string;
  acceptExplanation: string;
  offers: Record<'received' | 'sent', string>;
  offerNotes: Record<'received' | 'sent', string>;
  offerAnswers: Record<'accept' | 'cancel' | 'decline', string>;
  sharedLabel: string;
  linkIncomplete: string;
  linkNeedsPassword: string;
  openLink: string;
  openInDrive: string;
  emptySharedFolder: string;
  downloadLabel: (name: string) => string;

  /** Isolate the name, because it can be in the other direction. */
  shareTitle: (name: string) => string;
  people: string;
  links: string;
  addPerson: string;
  nobodyFound: string;
  roles: Record<'owner' | 'editor' | 'viewer', string>;
  roleOf: (name: string) => string;
  removeAccess: string;

  /** Takes the own setting of an item away, so the folder above decides. */
  sameAsFolder: string;

  /** The name of a folder above, when the user may know it. */
  accessFrom: (folderName: string | undefined) => string;
  anyoneWithLink: string;
  linkOff: string;
  linkOpenAbove: (role: string) => string;
  linkAccessNote: string;
  copyLink: string;
  copied: string;
  copyByHand: string;
  shareLinks: string;
  shareLinksNote: string;
  newShareLink: string;
  shareLinkFrom: (day: string) => string;
  linkInactive: string;
  linkUntil: (day: string) => string;
  linkHasPassword: string;
  linkOnlyShows: string;
  editLink: (name: string) => string;
  deleteLink: (name: string) => string;
  deleteLinkQuestion: string;
  deleteForGood: string;
  allowDownload: string;
  downloadsNote: string;
  usePassword: string;
  password: string;
  newPassword: string;
  passwordTooShort: (length: number) => string;
  useLastDay: string;
  lastDay: string;
  dayIsOver: string;

  /** Core decides how long items stay, so do not name a number of days. */
  trashNote: string;
  restoreAll: string;
  emptyTrash: string;
  emptyTrashTitle: string;
  emptyTrashExplanation: string;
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
  routeNotFound: string;
  notSignedIn: string;
  tokenFailed: string;
  userSuspended: string;
  insufficientRole: string;
  movedIntoItself: string;
  differentDrives: string;
  differentFolders: string;
  tooDeep: string;
  inTrash: string;
  notInTrash: string;
  userNotFound: string;
  ownerRoleFixed: string;
  shareLinkGone: string;
  offerPending: string;
  offerGone: string;
  alreadyOwner: string;

  wrongPassword: string;
  tooManyAttempts: string;
  visitEnded: string;
  downloadNotAllowed: string;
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
} & Record<Section, string>;

/** The texts that explain a failure. */
export type ErrorMessageKey =
  | 'networkFailed'
  | 'notFound'
  | 'routeNotFound'
  | 'notSignedIn'
  | 'tokenFailed'
  | 'userSuspended'
  | 'insufficientRole'
  | 'movedIntoItself'
  | 'differentDrives'
  | 'differentFolders'
  | 'tooDeep'
  | 'inTrash'
  | 'notInTrash'
  | 'userNotFound'
  | 'ownerRoleFixed'
  | 'shareLinkGone'
  | 'offerPending'
  | 'offerGone'
  | 'alreadyOwner'
  | 'wrongPassword'
  | 'tooManyAttempts'
  | 'visitEnded'
  | 'downloadNotAllowed'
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
