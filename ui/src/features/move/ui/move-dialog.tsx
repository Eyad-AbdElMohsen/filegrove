import type { NodeView } from '@filegrove/sdk';
import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { DialogActions } from '../../../shared/ui/dialog-actions.js';
import { Dialog } from '../../../shared/ui/dialog.js';
import { Breadcrumbs } from '../../folder-path/index.js';
import { useMoveDialog } from '../hooks/use-move-dialog.js';
import { FolderPicker } from './folder-picker.js';

type MoveDialogProps = {
  nodes: NodeView[];
  onClose: () => void;
};

/** Moves items without dragging. The open folder is the destination. */
export function MoveDialog({ nodes, onClose }: MoveDialogProps): ReactElement {
  const { messages } = useFilegrove();
  const dialog = useMoveDialog(nodes, onClose);
  const { isPending, location } = dialog;

  return (
    <Dialog
      isPending={isPending}
      onClose={onClose}
      title={messages.moveTitle(nodes.length)}
    >
      <Breadcrumbs
        location={location}
        onFocusTaken={dialog.forgetFocus}
        onNavigate={dialog.open}
        takesFocus={dialog.takesFocus}
      />
      <FolderPicker
        key={dialog.destinationId}
        location={location}
        movingIds={dialog.movingIds}
        onOpenFolder={(folderId) => {
          dialog.open({ section: location.section, folderId });
        }}
      />
      <DialogActions
        error={dialog.error}
        isConfirmDisabled={!dialog.canMoveHere}
        isPending={isPending}
        label={messages.moveHere}
        onCancel={onClose}
        onConfirm={dialog.move}
      />
    </Dialog>
  );
}
