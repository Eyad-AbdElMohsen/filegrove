import type { Locale, Messages } from '../i18n/types/messages.type.js';
import type { FilegroveFailure } from './filegrove-failure.type.js';

export interface FilegroveProps {
  /** Address of Filegrove core, such as `https://files.example.com`. */
  apiUrl: string;

  /**
   * Returns a new user token. Your backend gets it from core with the API key.
   * To show the drive of another user, also change the `key` of the component.
   */
  getToken: () => Promise<string>;

  /** English by default. */
  locale?: Locale;

  /** Replaces single texts. */
  messages?: Partial<Messages>;

  /** Follows the system by default. */
  theme?: Theme;

  /** For your own logs. The user has already seen a message. */
  onError?: (failure: FilegroveFailure) => void;
}

export type Theme = 'light' | 'dark' | 'system';
