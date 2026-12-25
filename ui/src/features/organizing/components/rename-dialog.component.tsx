import type { NodeView } from '@filegrove/sdk';
import type { ReactElement } from 'react';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import { useRenameNode } from '../hooks/use-rename-node.hook.js';
import { NameDialog } from './name-dialog.component.js';

export function RenameDialog({
  node,
  onClose,
}: {
  node: NodeView;
  onClose: () => void;
}): ReactElement {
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
