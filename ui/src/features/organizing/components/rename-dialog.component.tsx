import type { ReactElement } from 'react';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import { useRenameNode } from '../hooks/use-rename-node.hook.js';
import { NameDialog } from './name-dialog.component.js';

export function RenameDialog({
  node,
  onClose,
}: {
  node: Schemas['NodeViewResponseDto'];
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
