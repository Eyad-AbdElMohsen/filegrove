import type { NodeView } from '@filegrove/sdk';
import { ListChecks } from 'lucide-react';
import { useRef } from 'react';
import type { ReactElement, ReactNode } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import type { NodeAction } from '../../../shared/types.js';
import type { ActionItem } from '../../../shared/ui/action-items.js';
import { ContextMenu } from '../../../shared/ui/context-menu.js';
import { useAllowedActions } from '../hooks/use-allowed-actions.js';
import { useNodeContextMenu } from '../hooks/use-node-context-menu.js';
import type { NodeSelection } from '../hooks/use-selection.js';
import { createActionItems } from './create-action-items.js';
import styles from './node-context-menu.module.css';

type NodeContextMenuProps = {
  /** What adds new items to this place. */
  addActions: ActionItem[];
  /** The list or the grid. */
  children: ReactNode;
  nodes: NodeView[];
  onAction: (action: NodeAction, nodes: NodeView[]) => void;
  selection: NodeSelection;
};

/** Opens a menu for the right button, on the items and beside them. */
export function NodeContextMenu({
  addActions,
  children,
  nodes,
  onAction,
  selection,
}: NodeContextMenuProps): ReactElement {
  const { messages } = useFilegrove();
  const areaRef = useRef<HTMLDivElement>(null);
  const { close, menu, onContextMenu } = useNodeContextMenu(nodes, selection);
  const { select, selectedNodes } = selection;
  const allowedActions = useAllowedActions(selectedNodes);
  const selectAll = {
    icon: ListChecks,
    label: messages.selectAll,
    onAction: () => {
      select('all');
    },
  };
  const actions = menu?.isForItems
    ? createActionItems({
        allowedActions,
        messages,
        nodes: selectedNodes,
        onAction,
      })
    : [...addActions, ...(nodes.length > 0 ? [selectAll] : [])];

  return (
    <div className={styles.area} onContextMenu={onContextMenu} ref={areaRef}>
      {children}
      {menu && actions.length > 0 && (
        <ContextMenu
          actions={actions}
          areaRef={areaRef}
          label={
            menu.isForItems
              ? messages.selectionActionsLabel
              : messages.placeActionsLabel
          }
          onClose={close}
          point={menu.point}
        />
      )}
    </div>
  );
}
