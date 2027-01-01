import type { NodeAction } from '../../../shared/types.js';

type PressedKey = {
  altKey: boolean;
  ctrlKey: boolean;
  key: string;
  metaKey: boolean;
  repeat: boolean;
  shiftKey: boolean;
};

/** Whichever of these the selected items allow. They never allow both. */
const DELETE_ACTIONS: NodeAction[] = ['trash', 'delete'];

const RENAME_ACTIONS: NodeAction[] = ['rename'];

const CUT_ACTIONS: NodeAction[] = ['cut'];

/** Something for the whole place, or one of these actions for the selection. */
export type Shortcut = 'selectAll' | 'paste' | NodeAction[];

/** What a key does with the items. */
export function getShortcut({
  altKey,
  ctrlKey,
  key,
  metaKey,
  repeat,
  shiftKey,
}: PressedKey): Shortcut | null {
  // A key that is held down must not delete one item after the other.
  if (altKey || shiftKey || repeat) {
    return null;
  }

  if (ctrlKey || metaKey) {
    return getShortcutWithControl(key, metaKey);
  }

  switch (key) {
    case 'Delete':
      return DELETE_ACTIONS;

    case 'F2':
      return RENAME_ACTIONS;

    default:
      return null;
  }
}

function getShortcutWithControl(
  key: string,
  hasCommandKey: boolean,
): Shortcut | null {
  switch (key.toLowerCase()) {
    case 'a':
      return 'selectAll';

    case 'v':
      return 'paste';

    case 'x':
      return CUT_ACTIONS;

    case 'backspace':
      // The keyboards of a Mac have no Delete key like the others.
      return hasCommandKey ? DELETE_ACTIONS : null;

    default:
      return null;
  }
}
