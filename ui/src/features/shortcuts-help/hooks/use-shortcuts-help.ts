import { useState } from 'react';
import type { KeyboardEvent } from 'react';

export type ShortcutsHelp = {
  close: () => void;
  isOpen: boolean;
  /** To put on the element around the drive. */
  onKeyDown: (event: KeyboardEvent) => void;
  open: () => void;
};

/** Opens the list of shortcuts with the key that many apps use for it. */
export function useShortcutsHelp(): ShortcutsHelp {
  const [isOpen, setIsOpen] = useState(false);

  return {
    close: () => {
      setIsOpen(false);
    },
    isOpen,
    onKeyDown: ({ currentTarget, key, target }) => {
      // In a text field it is a letter like the others. React also reports the
      // keys of dialogs here, although they are elsewhere.
      if (
        key === '?' &&
        target instanceof Node &&
        currentTarget.contains(target) &&
        !(target instanceof HTMLInputElement)
      ) {
        setIsOpen(true);
      }
    },
    open: () => {
      setIsOpen(true);
    },
  };
}
