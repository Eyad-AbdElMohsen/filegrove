import type { Locale, Messages } from '../i18n/types/messages.type.js';
import type { AppUser } from './app-user.type.js';
import type { FilegroveChange } from './filegrove-change.type.js';
import type { FilegroveFailure } from './filegrove-failure.type.js';
import type { FilegroveLocation } from './filegrove-location.type.js';

export interface FilegroveProps {
  /** Address of Filegrove core, such as `https://files.example.com`. */
  apiUrl: string;

  /**
   * Returns a new user token. Your backend gets it from core with the API key.
   * To show the drive of another user, also change the `key` of the component.
   */
  getToken: () => Promise<string>;

  /**
   * Finds people in your app by what the user types. Without it, nobody new can
   * be added to an item.
   */
  searchUsers?: (query: string, signal: AbortSignal) => Promise<AppUser[]>;

  /**
   * The page of your app that shows `FilegroveShared`. What to show is added
   * after a `#`, so the address cannot have one of its own. Without it, no new
   * links can be made.
   */
  sharePageUrl?: string;

  /** English by default. */
  locale?: Locale;

  /** Replaces single texts. */
  messages?: Partial<Messages>;

  /** Follows the system by default. */
  theme?: Theme;

  /**
   * The place to show, for apps that keep it in their address. Change it when
   * `onLocationChange` is called. Without it, the drive navigates by itself.
   */
  location?: FilegroveLocation;

  onLocationChange?: (location: FilegroveLocation) => void;

  /**
   * Called after core has saved a change of the user, such as an upload. Stars
   * are not told, because only the user sees them.
   */
  onChange?: (change: FilegroveChange) => void;

  /** For your own logs. The user has already seen a message. */
  onError?: (failure: FilegroveFailure) => void;
}

export type Theme = 'light' | 'dark' | 'system';
