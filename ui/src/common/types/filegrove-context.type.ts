import type { ApiClient } from '../../api/types/api-client.type.js';
import type { Messages } from '../../i18n/types/messages.type.js';
import type { FilegroveChange } from '../../types/filegrove-change.type.js';
import type { FilegroveProps } from '../../types/filegrove-props.type.js';

/** What every part of a drive can use. */
export interface FilegroveContextValue {
  api: ApiClient;

  /** For when the focused element is about to go. */
  focusDrive: () => void;

  messages: Messages;

  /** Tells the app what the user changed. */
  reportChange: (change: FilegroveChange) => void;

  /** For failures outside of queries and mutations, which report by themselves. */
  reportFailure: (error: Error) => void;

  searchUsers: FilegroveProps['searchUsers'];
  sharePageUrl: string | undefined;
}
