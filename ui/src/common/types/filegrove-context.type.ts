import type { Messages } from '../../i18n/types/messages.type.js';

/** What every part of a drive, or of a page for a link, can use. */
export interface FilegroveContextValue {
  /** For when the focused element is about to go. */
  focusDrive: () => void;

  messages: Messages;

  /** For failures outside of queries and mutations, which report by themselves. */
  reportFailure: (error: Error) => void;

  /** The page of the app for links. Without it, core has one. */
  sharePageUrl: string | undefined;
}
