import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { DialogActions } from '../../../shared/ui/dialog-actions.js';
import { Dialog } from '../../../shared/ui/dialog.js';
import { useChangeWholeTrash } from '../hooks/use-change-whole-trash.js';

type EmptyTrashDialogProps = { onClose: () => void };

/** Nothing can bring the items back, so this asks first. */
export function EmptyTrashDialog({
  onClose,
}: EmptyTrashDialogProps): ReactElement {
  const { focusDrive, messages } = useFilegrove();
  const changeTrash = useChangeWholeTrash();

  return (
    <Dialog
      isPending={changeTrash.isPending}
      onClose={onClose}
      title={messages.emptyTrashTitle}
    >
      <p>{messages.emptyTrashExplanation}</p>
      <p>{messages.deleteExplanation}</p>
      <DialogActions
        error={changeTrash.error}
        isConfirmDisabled={false}
        isDangerous
        isPending={changeTrash.isPending}
        label={messages.emptyTrash}
        onCancel={onClose}
        onConfirm={() => {
          changeTrash.mutate('delete', {
            onSuccess: () => {
              onClose();
              // The button that opened this goes away with the last item.
              focusDrive();
            },
          });
        }}
      />
    </Dialog>
  );
}
