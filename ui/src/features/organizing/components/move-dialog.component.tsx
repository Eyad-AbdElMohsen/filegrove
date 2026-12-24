import { useState } from 'react';
import type { ReactElement } from 'react';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { DialogActions } from '../../../common/components/dialog-actions.component.js';
import { Dialog } from '../../../common/components/dialog.component.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import type { FilegroveLocation } from '../../../types/filegrove-location.type.js';
import { Breadcrumbs } from '../../drive/components/breadcrumbs.component.js';
import { useCanAddItems } from '../../drive/hooks/use-can-add-items.hook.js';
import { useMoveNodes } from '../hooks/use-move-nodes.hook.js';
import { FolderPicker } from './folder-picker.component.js';

/** Moves items without dragging. The open folder is the destination. */
export function MoveDialog({
  nodes,
  onClose,
}: {
  nodes: Schemas['NodeViewResponseDto'][];
  onClose: () => void;
}): ReactElement {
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
function getFirstLocation([
  firstNode,
]: Schemas['NodeViewResponseDto'][]): FilegroveLocation {
  return {
    section: firstNode?.isInOwnDrive ? 'myFiles' : 'sharedWithMe',
    folderId: firstNode?.parentId ?? undefined,
  };
}
