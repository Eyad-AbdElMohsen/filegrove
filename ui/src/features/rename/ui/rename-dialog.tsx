import type { NodeView } from '@filegrove/sdk';
import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { NameDialog } from '../../../shared/ui/name-dialog.js';
import { useRenameNode } from '../hooks/use-rename-node.js';

type RenameDialogProps = {
  node: NodeView;
  onClose: () => void;
};

export function RenameDialog({
  node,
  onClose,
}: RenameDialogProps): ReactElement {
  const { messages } = useFilegrove();
  const renameNode = useRenameNode(node.id);

  return (
    <NameDialog
      confirmLabel={messages.save}
      error={renameNode.error}
      initialName={node.name}
      isPending={renameNode.isPending}
      onClose={onClose}
      onSubmit={(name) => {
        renameNode.mutate(name, { onSuccess: onClose });
      }}
      title={messages.actions.rename}
    />
  );
}
