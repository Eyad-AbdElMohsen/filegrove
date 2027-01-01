import { useRef } from 'react';
import type { HTMLAttributes, RefObject } from 'react';
import { isTextDropItem, useDrop } from 'react-aria-components';
import { ITEM_DRAG_TYPE } from '../constants.js';
import type { NodeDrag } from '../types.js';
import { readDroppedIds } from '../utils/read-dropped-ids.js';

type FolderDropOptions = {
  /** Undefined where nothing can be dropped. */
  drag: NodeDrag | undefined;
  /** Null is the top of the user's own drive. */
  folderId: string | null;
  /** Whether files of the computer can be dropped here too. */
  takesFiles?: boolean;
};

type FolderDrop = {
  /** During a drag with the keyboard, the focus moves between such buttons. */
  buttonRef: RefObject<HTMLButtonElement | null>;
  /** To put on the element around the button. */
  dropProps: HTMLAttributes<HTMLElement>;
  isDropTarget: boolean;
};

/** Lets the user drop items on a button that stands for a folder. */
export function useFolderDrop({
  drag,
  folderId,
  takesFiles = false,
}: FolderDropOptions): FolderDrop {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const { dropProps, isDropTarget } = useDrop({
    isDisabled: !drag,
    ref: buttonRef,
    getDropOperation: (types) => {
      if (drag && types.has(drag.dragType)) {
        return 'move';
      }

      // Browsers do not always say that a drag has files.
      return takesFiles && !types.has(ITEM_DRAG_TYPE) ? 'copy' : 'cancel';
    },
    onDrop: ({ items }) => {
      if (!drag) {
        return;
      }

      if (takesFiles) {
        drag.addDroppedFiles(items, folderId);
      }

      void readDroppedIds(items.filter(isTextDropItem), drag.dragType).then(
        (nodeIds) => {
          drag.moveNodes(nodeIds, folderId);
        },
      );
    },
  });

  return { buttonRef, dropProps, isDropTarget };
}
