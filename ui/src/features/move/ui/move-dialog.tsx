import type { NodeView } from '@filegrove/sdk';
import { useState } from 'react';
import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import type { FilegroveLocation } from '../../../shared/types.js';
import { DialogActions } from '../../../shared/ui/dialog-actions.js';
import { Dialog } from '../../../shared/ui/dialog.js';
import { Breadcrumbs } from '../../folder-path/index.js';
import { useCanAddItems } from '../../items/index.js';
import { useMoveNodes } from '../hooks/use-move-nodes.js';
import { FolderPicker } from './folder-picker.js';

type MoveDialogProps = {
  nodes: NodeView[];
  onClose: () => void;
};

/** Moves items without dragging. The open folder is the destination. */
export function MoveDialog({ nodes, onClose }: MoveDialogProps): ReactElement {
  const { messages } = useFilegrove();
  const moveNodes = useMoveNodes();
  const [location, setLocation] = useState(() => getFirstLocation(nodes));
  const [takesFocus, setTakesFocus] = useState(false);
  const canAddItems = useCanAddItems(location);
  const destinationId = location.folderId ?? null;
  const isAlreadyThere = nodes.every(
    ({ parentId }) => parentId === destinationId,
  );

  function openFolder(newLocation: FilegroveLocation): void {
    // The items are on their way to the folder that is open now.
    if (moveNodes.isPending) {
      return;
    }

    moveNodes.reset();
    setLocation(newLocation);
    setTakesFocus(true);
  }

  function move(): void {
    moveNodes.mutate(
      { destinationId, nodeIds: nodes.map(({ id }) => id) },
      { onSuccess: onClose },
    );
  }

  return (
    <Dialog
      isPending={moveNodes.isPending}
      onClose={onClose}
      title={messages.moveTitle(nodes.length)}
    >
      <Breadcrumbs
        location={location}
        onFocusTaken={() => {
          setTakesFocus(false);
        }}
        onNavigate={openFolder}
        takesFocus={takesFocus}
      />
      <FolderPicker
        key={destinationId}
        location={location}
        movingIds={nodes.map(({ id }) => id)}
        onOpenFolder={(folderId) => {
          openFolder({ section: location.section, folderId });
        }}
      />
      <DialogActions
        error={moveNodes.error}
        isConfirmDisabled={!canAddItems || isAlreadyThere}
        isPending={moveNodes.isPending}
        label={messages.moveHere}
        onCancel={onClose}
        onConfirm={move}
      />
    </Dialog>
  );
}

/** Starts where the items are, as far as the user may know that. */
function getFirstLocation([firstNode]: NodeView[]): FilegroveLocation {
  return {
    section: firstNode?.isInOwnDrive ? 'myFiles' : 'sharedWithMe',
    folderId: firstNode?.parentId ?? undefined,
  };
}
