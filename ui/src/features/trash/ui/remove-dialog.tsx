import type { NodeView } from '@filegrove/sdk';
import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { DialogActions } from '../../../shared/ui/dialog-actions.js';
import { Dialog } from '../../../shared/ui/dialog.js';
import { useRemovalPreview } from '../hooks/use-removal-preview.js';
import { useRemoveNodes } from '../hooks/use-remove-nodes.js';

type RemoveDialogProps = {
  nodes: NodeView[];
  onClose: () => void;
};

/** Tells whom a removal affects, because the user cannot see that. */
export function RemoveDialog({
  nodes,
  onClose,
}: RemoveDialogProps): ReactElement {
  const { messages } = useFilegrove();
  const nodeIds = nodes.map(({ id }) => id);
  const { data: preview, error, isFetching } = useRemovalPreview(nodeIds);
  const removeNodes = useRemoveNodes();

  return (
    <Dialog
      isPending={removeNodes.isPending}
      onClose={onClose}
      title={messages.removeTitle(nodes.length)}
    >
      <p>{messages.removeExplanation}</p>
      <p role="status">
        {preview && !isFetching
          ? messages.removalEffect(preview.itemCount, preview.affectedUserCount)
          : !error && messages.loading}
      </p>
      <DialogActions
        error={removeNodes.error ?? error}
        isConfirmDisabled={isFetching || error !== null}
        isPending={removeNodes.isPending}
        label={messages.remove}
        onCancel={onClose}
        onConfirm={() => {
          removeNodes.mutate(nodeIds, { onSuccess: onClose });
        }}
      />
    </Dialog>
  );
}
