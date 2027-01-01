import type { NodeView } from '@filegrove/sdk';
import { useState } from 'react';
import type { FilegroveLocation } from '../../../shared/types.js';
import { useCanAddItems } from '../../items/index.js';
import { useMoveNodes } from './use-move-nodes.js';

type MoveDialogState = {
  canMoveHere: boolean;
  destinationId: string | null;
  error: Error | null;

  /** The open folder has taken the focus. */
  forgetFocus: () => void;
  isPending: boolean;
  location: FilegroveLocation;
  move: () => void;
  movingIds: string[];
  open: (location: FilegroveLocation) => void;
  takesFocus: boolean;
};

/** Opens one folder after another, and moves the items into the open one. */
export function useMoveDialog(
  nodes: NodeView[],
  onMoved: () => void,
): MoveDialogState {
  const moveNodes = useMoveNodes();
  const [location, setLocation] = useState(() => getFirstLocation(nodes));
  const [takesFocus, setTakesFocus] = useState(false);
  const canAddItems = useCanAddItems(location);
  const destinationId = location.folderId ?? null;
  const isAlreadyThere = nodes.every(
    ({ parentId }) => parentId === destinationId,
  );
  const movingIds = nodes.map(({ id }) => id);

  return {
    canMoveHere: canAddItems && !isAlreadyThere,
    destinationId,
    error: moveNodes.error,
    forgetFocus: () => {
      setTakesFocus(false);
    },
    isPending: moveNodes.isPending,
    location,
    move: () => {
      moveNodes.mutate(
        { destinationId, nodeIds: movingIds },
        { onSuccess: onMoved },
      );
    },
    movingIds,
    open: (newLocation) => {
      // The items are on their way to the folder that is open now.
      if (moveNodes.isPending) {
        return;
      }

      moveNodes.reset();
      setLocation(newLocation);
      setTakesFocus(true);
    },
    takesFocus,
  };
}

/** Starts where the items are, as far as the user may know that. */
function getFirstLocation([firstNode]: NodeView[]): FilegroveLocation {
  return {
    section: firstNode?.isInOwnDrive ? 'myFiles' : 'sharedWithMe',
    folderId: firstNode?.parentId ?? undefined,
  };
}
