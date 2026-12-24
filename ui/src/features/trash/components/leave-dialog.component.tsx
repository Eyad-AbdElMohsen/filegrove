import type { ReactElement } from 'react';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { DialogActions } from '../../../common/components/dialog-actions.component.js';
import { Dialog } from '../../../common/components/dialog.component.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import { useLeaveNode } from '../hooks/use-leave-node.hook.js';

/** The user cannot take the access back alone, so this asks first. */
export function LeaveDialog({
  node,
  onClose,
}: {
  node: Schemas['NodeViewResponseDto'];
  onClose: () => void;
}): ReactElement {
  const { messages } = useFilegrove();
  const leaveNode = useLeaveNode();

  return (
    <Dialog
      isPending={leaveNode.isPending}
      onClose={onClose}
      title={messages.leaveTitle}
    >
      <bdi>{node.name}</bdi>
      <p>{messages.leaveExplanation}</p>
      <DialogActions
        error={leaveNode.error}
        isConfirmDisabled={false}
        isPending={leaveNode.isPending}
        label={messages.remove}
        onCancel={onClose}
        onConfirm={() => {
          leaveNode.mutate(node.id, { onSuccess: onClose });
        }}
      />
    </Dialog>
  );
}
