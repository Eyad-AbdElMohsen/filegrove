import type { NodeView } from '@filegrove/sdk';
import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { NameDialog } from '../../../shared/ui/name-dialog.js';
import { useGroupNodes } from '../hooks/use-group-nodes.js';

type GroupDialogProps = {
  nodes: NodeView[];
  onClose: () => void;
};

/** Puts the items into a new folder in the same place. */
export function GroupDialog({
  nodes,
  onClose,
}: GroupDialogProps): ReactElement {
  const { messages } = useFilegrove();
  const groupNodes = useGroupNodes();
  const nodeIds = nodes.map(({ id }) => id);

  return (
    <NameDialog
      confirmLabel={messages.create}
      error={groupNodes.error}
      isPending={groupNodes.isPending}
      onClose={onClose}
      onSubmit={(name) => {
        groupNodes.mutate({ name, nodeIds }, { onSuccess: onClose });
      }}
      title={messages.groupTitle(nodes.length)}
    />
  );
}
