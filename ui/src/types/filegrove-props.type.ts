import type { DriveChange } from '@filegrove/sdk';
import type { ConnectionOptions } from '../connection/types/connection-options.type.js';
import type { Locale, Messages } from '../i18n/types/messages.type.js';
import type { FilegroveFailure } from './filegrove-failure.type.js';
import type { FilegroveLocation } from './filegrove-location.type.js';

/**
 * Nothing here is needed. Inside `FilegroveProvider`, that one has the
 * connection, so `endpoint`, `headers` and `credentials` do nothing here.
 */
export interface FilegroveProps extends ConnectionOptions {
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
   * Your own page for links, which shows `FilegroveShared`. What to show is
   * added after a `#`, so the address cannot have one of its own. Without it,
   * links open the page that Filegrove itself has.
   */
  sharePageUrl?: string;

  /** Called after a change is saved. Stars only matter to the user. */
  onChange?: (change: DriveChange) => void;

  /** For your own logs. The user has already seen a message. */
  onError?: (failure: FilegroveFailure) => void;
}

export type Theme = 'light' | 'dark' | 'system';
