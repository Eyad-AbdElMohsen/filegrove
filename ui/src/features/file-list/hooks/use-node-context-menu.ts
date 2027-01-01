import type { NodeView } from '@filegrove/sdk';
import { useState } from 'react';
import type { MouseEvent } from 'react';
import type { Point } from '../../../shared/types.js';
import type { NodeSelection } from './use-selection.js';

type OpenContextMenu = {
  /** Whether it is for the selected items, or for the place around them. */
  isForItems: boolean;
  point: Point;
};

type NodeContextMenuState = {
  close: () => void;
  menu: OpenContextMenu | null;
  /** To put on the element around the items. */
  onContextMenu: (event: MouseEvent) => void;
};

/**
 * Opens a menu where the right button clicks. Like on a desktop, an item that
 * is not selected yet becomes the only one that is.
 */
export function useNodeContextMenu(
  nodes: NodeView[],
  { select, selectedIds }: NodeSelection,
): NodeContextMenuState {
  const [menu, setMenu] = useState<OpenContextMenu | null>(null);

  function onContextMenu(event: MouseEvent): void {
    const { clientX, clientY, currentTarget, target } = event;

    // React also reports clicks in dialogs here, although they are elsewhere.
    // A long press on a touch screen starts a selection instead.
    if (
      !(target instanceof Element) ||
      !currentTarget.contains(target) ||
      isTouch(event)
    ) {
      return;
    }

    const clickedId = getItemId(target);
    const isForItems = nodes.some(({ id }) => id === clickedId);

    event.preventDefault();

    if (!isForItems) {
      select(new Set());
    } else if (clickedId !== null && !selectedIds.has(clickedId)) {
      select(new Set([clickedId]));
    }

    setMenu({ isForItems, point: { x: clientX, y: clientY } });
  }

  return {
    close: () => {
      setMenu(null);
    },
    menu,
    onContextMenu,
  };
}

/** React Aria puts the id on every row, in the table and in the grid. */
function getItemId(element: Element): string | null {
  return element.closest('[role="row"]')?.getAttribute('data-key') ?? null;
}

function isTouch({ nativeEvent }: MouseEvent): boolean {
  return 'pointerType' in nativeEvent && nativeEvent.pointerType === 'touch';
}
