import type { NodeView } from '@filegrove/sdk';
import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import type { NodeAction } from '../../../shared/types.js';
import { IconButton } from '../../../shared/ui/icon-button.js';
import { useAllowedActions } from '../hooks/use-allowed-actions.js';
import { createActionItems } from './create-action-items.js';
import styles from './quick-actions.module.css';

type QuickActionsProps = {
  node: NodeView;
  onAction: (action: NodeAction, nodes: NodeView[]) => void;
  /** Only those that fit on a card. */
  isShort?: boolean;
};

const SHORT: NodeAction[] = [
  'details',
  'share',
  'download',
  'star',
  'unstar',
  'restore',
];

const QUICK: NodeAction[] = [
  'share',
  'download',
  'rename',
  'star',
  'unstar',
  'restore',
  'details',
];

/** The most used actions, as buttons that show under the pointer. */
export function QuickActions({
  node,
  onAction,
  isShort = false,
}: QuickActionsProps): ReactElement {
  const { messages } = useFilegrove();
  const allowedActions = useAllowedActions([node]).filter(({ action }) =>
    (isShort ? SHORT : QUICK).includes(action),
  );
  const items = createActionItems({
    allowedActions,
    messages,
    nodes: [node],
    onAction,
  });

  return (
    <span className={styles.actions}>
      {items.map(({ icon, isDisabled, label, onAction: run }) => (
        <IconButton
          icon={icon}
          isDisabled={isDisabled}
          key={label}
          label={messages.quickAction(label, node.name)}
          onPress={run}
        />
      ))}
    </span>
  );
}
