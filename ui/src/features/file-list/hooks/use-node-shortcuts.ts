import type { KeyboardEvent, MouseEvent, SyntheticEvent } from 'react';
import type { NodeAction } from '../../../shared/types.js';
import type { Paste } from '../../clipboard/index.js';
import { getShortcut } from '../utils/get-shortcut.js';
import { useAllowedActions } from './use-allowed-actions.js';
import type { NodeSelection } from './use-selection.js';

type NodeShortcutsOptions = {
  onAction: (action: NodeAction, nodes: NodeSelection['selectedNodes']) => void;
  pasting: Paste;
  selection: NodeSelection;
};

/** To put on the element around the items and their title. */
type NodeShortcuts = {
  onKeyDown: (event: KeyboardEvent) => void;
  onClick: (event: MouseEvent<HTMLElement>) => void;
};

/**
 * Lets the keyboard rename, delete and select items, also while the focus is
 * beside the list, such as on the title of a folder that has just opened.
 */
export function useNodeShortcuts({
  onAction,
  pasting: { canPaste, paste },
  selection: { select, selectedNodes },
}: NodeShortcutsOptions): NodeShortcuts {
  const allowedActions = useAllowedActions(selectedNodes);

  function onKeyDown(event: KeyboardEvent): void {
    const shortcut = getShortcut(event);

    if (!shortcut || event.isDefaultPrevented() || !isInside(event)) {
      return;
    }

    if (shortcut === 'selectAll') {
      event.preventDefault();
      select('all');

      return;
    }

    if (shortcut === 'paste') {
      if (canPaste) {
        event.preventDefault();
        paste();
      }

      return;
    }

    const allowedAction = allowedActions.find(
      ({ action, isDisabled }) => shortcut.includes(action) && !isDisabled,
    );

    if (allowedAction) {
      event.preventDefault();
      onAction(allowedAction.action, selectedNodes);
    }
  }

  return { onKeyDown, onClick: takeFocus };
}

/**
 * React Aria keeps the focus where it was after a click beside the items. The
 * shortcuts only work when it is in here.
 */
function takeFocus(event: MouseEvent<HTMLElement>): void {
  const { currentTarget } = event;

  // A menu or dialog that the click has opened must keep the focus.
  const isAround = document.activeElement?.contains(currentTarget);

  if (isInside(event) && isAround && document.activeElement !== currentTarget) {
    currentTarget.focus({ preventScroll: true });
  }
}

/** React also reports events of dialogs here, although they are elsewhere. */
function isInside({ currentTarget, target }: SyntheticEvent): boolean {
  return target instanceof Node && currentTarget.contains(target);
}
