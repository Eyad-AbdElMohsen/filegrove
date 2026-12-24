import type { ReactElement } from 'react';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { Button } from '../../../common/components/button.component.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import { useFocusKeeper } from '../../../common/hooks/use-focus-keeper.hook.js';
import { MAX_ITEMS_PER_CHANGE } from '../constants/max-items-per-change.constant.js';
import type { NodeAction } from '../types/node-action.type.js';
import { NodeMenu } from './node-menu.component.js';
import styles from './selection-bar.module.css';

export function SelectionBar({
  nodes,
  onAction,
  onClear,
}: {
  nodes: Schemas['NodeViewResponseDto'][];
  onAction: (
    action: NodeAction,
    nodes: Schemas['NodeViewResponseDto'][],
  ) => void;
  onClear: () => void;
}): ReactElement {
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
