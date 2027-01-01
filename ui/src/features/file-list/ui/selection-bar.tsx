import type { NodeView } from '@filegrove/sdk';
import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { useFocusKeeper } from '../../../shared/hooks/use-focus-keeper.js';
import type { NodeAction } from '../../../shared/types.js';
import { Button } from '../../../shared/ui/button.js';
import { MAX_ITEMS_PER_CHANGE } from '../../items/index.js';
import { NodeMenu } from './node-menu.js';
import styles from './selection-bar.module.css';

type SelectionBarProps = {
  nodes: NodeView[];
  onAction: (action: NodeAction, nodes: NodeView[]) => void;
  onClear: () => void;
};

export function SelectionBar({
  nodes,
  onAction,
  onClear,
}: SelectionBarProps): ReactElement {
  const { focusDrive, messages } = useFilegrove();
  // The items can go away, and the selection with them.
  const focusKeeperRef = useFocusKeeper<HTMLDivElement>();

  function clear(): void {
    focusDrive();
    onClear();
  }

  return (
    <div className={styles.bar} ref={focusKeeperRef}>
      <span>{messages.selectedCount(nodes.length)}</span>
      {nodes.length > MAX_ITEMS_PER_CHANGE && (
        <span>{messages.tooManySelected(MAX_ITEMS_PER_CHANGE)}</span>
      )}
      <NodeMenu
        label={messages.selectionActionsLabel}
        nodes={nodes}
        onAction={onAction}
      />
      <Button variant="quiet" onPress={clear}>
        {messages.clearSelection}
      </Button>
    </div>
  );
}
