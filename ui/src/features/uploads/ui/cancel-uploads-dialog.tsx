import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { DialogActions } from '../../../shared/ui/dialog-actions.js';
import { Dialog } from '../../../shared/ui/dialog.js';

type CancelUploadsDialogProps = {
  onClose: () => void;
  onConfirm: () => void;
};

/** One press could throw away hours of work, so this asks first. */
export function CancelUploadsDialog({
  onClose,
  onConfirm,
}: CancelUploadsDialogProps): ReactElement {
  const { messages } = useFilegrove();

  return (
    <Dialog
      isPending={false}
      onClose={onClose}
      title={messages.cancelUploadsTitle}
    >
      <p>{messages.cancelUploadsExplanation}</p>
      <DialogActions
        cancelLabel={messages.keepUploading}
        error={null}
        isConfirmDisabled={false}
        isPending={false}
        label={messages.cancelAll}
        onCancel={onClose}
        onConfirm={onConfirm}
      />
    </Dialog>
  );
}
