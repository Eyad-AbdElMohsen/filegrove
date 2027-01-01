import type { NodeView } from '@filegrove/sdk';
import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import type { NodeAction } from '../../../shared/types.js';
import { Button } from '../../../shared/ui/button.js';
import { createActionItems, useAllowedActions } from '../../file-list/index.js';
import styles from './details-drawer.module.css';

type DrawerActionsProps = {
  node: NodeView;
  onAction: (action: NodeAction, nodes: NodeView[]) => void;
};

/** The few things that are done most. The menu of the item has the rest. */
const SHOWN: NodeAction[] = ['open', 'share', 'download'];

export function DrawerActions({
  node,
  onAction,
}: DrawerActionsProps): ReactElement {
  const { messages } = useFilegrove();
  const allowedActions = useAllowedActions([node]).filter(({ action }) =>
    SHOWN.includes(action),
  );
  const items = createActionItems({
    allowedActions,
    messages,
    nodes: [node],
    onAction,
  });

  return (
    <div className={styles.actions}>
      {items.map(({ icon: Icon, isDisabled, label, onAction: run }) => (
        <Button isDisabled={isDisabled} key={label} onPress={run}>
          <Icon className={styles.icon} />
          {label}
        </Button>
      ))}
    </div>
  );
}
