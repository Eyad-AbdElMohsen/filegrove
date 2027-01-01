import type { NodeView } from '@filegrove/sdk';
import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { DialogActions } from '../../../shared/ui/dialog-actions.js';
import { Dialog } from '../../../shared/ui/dialog.js';
import { useLeaveNode } from '../hooks/use-leave-node.js';

type LeaveDialogProps = {
  node: NodeView;
  onClose: () => void;
};

/** The user cannot take the access back alone, so this asks first. */
export function LeaveDialog({ node, onClose }: LeaveDialogProps): ReactElement {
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
