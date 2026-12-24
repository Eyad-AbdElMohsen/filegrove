import type { ReactElement } from 'react';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import { useGroupNodes } from '../hooks/use-group-nodes.hook.js';
import { NameDialog } from './name-dialog.component.js';

/** Puts the items into a new folder in the same place. */
export function GroupDialog({
  nodes,
  onClose,
}: {
  nodes: Schemas['NodeViewResponseDto'][];
  onClose: () => void;
}): ReactElement {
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
