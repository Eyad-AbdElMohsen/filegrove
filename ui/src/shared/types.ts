import type {
  DriveChange,
  DriveClientOptions,
  FailureCode,
} from '@filegrove/sdk';
import type { Locale, Messages } from '../messages/types.js';

/** How to reach the Filegrove route in the backend of the app. */
export type ConnectionOptions = Pick<
  DriveClientOptions,
  'credentials' | 'endpoint' | 'headers'
>;

/** What a user can do with one or more items. */
export type NodeAction =
  | 'open'
  | 'details'
  | 'download'
  | 'share'
  | 'copyLink'
  | 'offer'
  | 'star'
  | 'unstar'
  | 'rename'
  | 'replace'
  | 'move'
  | 'cut'
  | 'group'
  | 'trash'
  | 'restore'
  | 'delete'
  | 'remove'
  | 'leave';

/** What the list shows of an item. */
export type NodeColumn = 'name' | 'owner' | 'updatedAt' | 'size';

/** What the keyboard can do with the items. */
export type ShortcutName =
  | 'open'
  | 'rename'
  | 'trash'
  | 'selectAll'
  | 'cut'
  | 'paste'
  | 'clearSelection'
  | 'help';

/** What the list can be in order of, and the types it can show. */
export type SortField = NodeColumn | 'kind';

/** One choice can stand for several kinds of files. */
export type KindFilter =
  | 'all'
  | 'folders'
  | 'images'
  | 'documents'
  | 'pdfs'
  | 'spreadsheets'
  | 'presentations'
  | 'videos'
  | 'audio'
  | 'archives'
  | 'others';

/** Where an upload is, from the queue to the drive. */
export type UploadStatus =
  'waiting' | 'sending' | 'finishing' | 'paused' | 'failed' | 'done';

/** What went wrong, without tokens, addresses or names of files. */
export type FilegroveFailure = {
  code: FailureCode;

  /** Null when there was no answer. */
  status: number | null;
};

export type Section =
  'myFiles' | 'recent' | 'sharedWithMe' | 'starred' | 'trash' | 'storage';

/** A place in the drive. Every value is a string, so it fits in an address. */
export type FilegroveLocation = {
  section: Section;

  /** An open folder. Its section is the first step of the path above it. */
  folderId?: string;

  /** Shows what has this text in its name, instead of the section or folder. */
  search?: string;
};

/**
 * Nothing here is needed. Inside `FilegroveProvider`, that one has the
 * connection, so `endpoint`, `headers` and `credentials` do nothing here.
 */
export type FilegroveProps = {
  /** English by default. */
  locale?: Locale;

  /** Replaces single texts. */
  messages?: Partial<Messages>;

  /** Follows the system by default. */
  theme?: Theme;

  /**
   * Called when the user switches between light and dark in the drive. Keep it
   * and give it back as `theme`, so the choice is there the next time.
   */
  onThemeChange?: (theme: 'light' | 'dark') => void;

  /**
   * The place to show, for apps that keep it in their address. Change it when
   * `onLocationChange` is called. Without it, the drive navigates by itself.
   */
  location?: FilegroveLocation;

  onLocationChange?: (location: FilegroveLocation) => void;

  /**
   * Your own page for links, which shows `FilegroveShared`. What to show is
   * added after a `#`, so the address cannot have one of its own. Without it,
   * links open the page that Filegrove itself has.
   */
  sharePageUrl?: string;

  /** Called after a change is saved. Stars only matter to the user. */
  onChange?: (change: DriveChange) => void;

  /** For your own logs. The user has already seen a message. */
  onError?: (failure: FilegroveFailure) => void;
} & ConnectionOptions;

export type Theme = 'light' | 'dark' | 'system';

export type FilegroveSharedProps = {
  /** Address of Filegrove core, such as `https://files.example.com`. */
  apiUrl: string;

  /**
   * For visitors who are signed in to your app. Show `Filegrove` with this
   * folder, where they can edit when the link allows it. Without it, the page
   * has no button for that.
   */
  onOpenFolder?: (folderId: string) => void;
} & Pick<FilegroveProps, 'locale' | 'messages' | 'onError' | 'theme'>;

/** A place in the window, in pixels from its top left corner. */
export type Point = { x: number; y: number };
