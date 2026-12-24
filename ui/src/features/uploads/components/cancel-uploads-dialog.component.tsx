import type { ReactElement } from 'react';
import { DialogActions } from '../../../common/components/dialog-actions.component.js';
import { Dialog } from '../../../common/components/dialog.component.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';

/** One press could throw away hours of work, so this asks first. */
export function CancelUploadsDialog({
  onClose,
  onConfirm,
}: {
  onClose: () => void;
  onConfirm: () => void;
}): ReactElement {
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
