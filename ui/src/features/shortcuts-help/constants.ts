import type { ShortcutName } from '../../shared/types.js';

type Shortcut = {
  keys: string;

  /** For the keyboards of a Mac, where they differ. */
  macKeys?: string;
  name: ShortcutName;
};

/** The names on the keys are the same in every language. */
export const SHORTCUTS: Shortcut[] = [
  { keys: 'Enter', name: 'open' },
  { keys: 'F2', name: 'rename' },
  { keys: 'Delete', macKeys: '⌘ ⌫', name: 'trash' },
  { keys: 'Ctrl + A', macKeys: '⌘ A', name: 'selectAll' },
  { keys: 'Ctrl + X', macKeys: '⌘ X', name: 'cut' },
  { keys: 'Ctrl + V', macKeys: '⌘ V', name: 'paste' },
  { keys: 'Esc', name: 'clearSelection' },
  { keys: '?', name: 'help' },
];
