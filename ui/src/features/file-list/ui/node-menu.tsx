import type { NodeView } from '@filegrove/sdk';
import { EllipsisVertical } from 'lucide-react';
import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import type { NodeAction } from '../../../shared/types.js';
import { ActionMenu } from '../../../shared/ui/action-menu.js';
import { IconButton } from '../../../shared/ui/icon-button.js';
import { useAllowedActions } from '../hooks/use-allowed-actions.js';
import { createActionItems } from './create-action-items.js';

type NodeMenuProps = {
  label: string;
  nodes: NodeView[];
  onAction: (action: NodeAction, nodes: NodeView[]) => void;
};

/** What the user can do with the items. Shows nothing when that is nothing. */
export function NodeMenu({
  label,
  nodes,
  onAction,
}: NodeMenuProps): ReactElement | null {
  const { messages } = useFilegrove();
  const allowedActions = useAllowedActions(nodes);

  if (allowedActions.length === 0) {
    return null;
  }

  return (
    <ActionMenu
      actions={createActionItems({ allowedActions, messages, nodes, onAction })}
    >
      <IconButton icon={EllipsisVertical} label={label} />
    </ActionMenu>
  );
}
