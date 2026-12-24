import type { ApiClient } from '../../api/types/api-client.type.js';
import type { Messages } from '../../i18n/types/messages.type.js';

/** What every part of a drive can use. */
export interface FilegroveContextValue {
  api: ApiClient;

  /** For when the focused element is about to go. */
  focusDrive: () => void;

  messages: Messages;
}
