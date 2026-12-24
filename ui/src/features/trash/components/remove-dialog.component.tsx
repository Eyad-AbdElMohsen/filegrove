import type { ReactElement } from 'react';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { DialogActions } from '../../../common/components/dialog-actions.component.js';
import { Dialog } from '../../../common/components/dialog.component.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import { useRemovalPreview } from '../hooks/use-removal-preview.hook.js';
import { useRemoveNodes } from '../hooks/use-remove-nodes.hook.js';

/** Tells whom a removal affects, because the user cannot see that. */
export function RemoveDialog({
  nodes,
  onClose,
}: {
  nodes: Schemas['NodeViewResponseDto'][];
  onClose: () => void;
}): ReactElement {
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
