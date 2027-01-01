import { createContext, use } from 'react';
import type { Messages } from '../../messages/types.js';

/** What every part of a drive, or of a page for a link, can use. */
export type FilegroveContextValue = {
  /** For when the focused element is about to go. */
  focusDrive: () => void;

  messages: Messages;

  /** Whether the drive is dark now, by choice or by the system. */
  isDark: boolean;

  /** Switches the drive between light and dark. */
  toggleTheme: () => void;

  /** For failures outside of queries and mutations, which report by themselves. */
  reportFailure: (error: Error) => void;

  /** The page of the app for links. Without it, core has one. */
  sharePageUrl: string | undefined;
};

export const FilegroveContext = createContext<FilegroveContextValue | null>(
  null,
);

export function useFilegrove(): FilegroveContextValue {
  const value = use(FilegroveContext);

  if (!value) {
    throw new Error('Render this inside FilegroveProvider');
  }

  return value;
}
