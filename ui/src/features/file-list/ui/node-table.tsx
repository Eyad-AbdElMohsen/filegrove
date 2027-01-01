import type { NodeView } from '@filegrove/sdk';
import { useState } from 'react';
import type { KeyboardEvent, ReactElement } from 'react';
import { VisuallyHidden } from 'react-aria';
import {
  Collection,
  Column,
  Table,
  TableBody,
  TableHeader,
  TableLoadMoreItem,
  Virtualizer,
  setInteractionModality,
} from 'react-aria-components';
import type { Key, Selection } from 'react-aria-components';
import { useElementWidth } from '../../../shared/hooks/use-element-width.js';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { useLatestCallback } from '../../../shared/hooks/use-latest-callback.js';
import type { NodeAction } from '../../../shared/types.js';
import { Checkbox } from '../../../shared/ui/checkbox.js';
import { EmptyState } from '../../../shared/ui/empty-state.js';
import { remToPixels } from '../../../shared/utils/rem-to-pixels.js';
import { DragPreview, useRowDrag } from '../../drag-drop/index.js';
import type { NodeDrag } from '../../drag-drop/index.js';
import { getNodeColumns } from '../utils/get-node-columns.js';
import { getTableSizes } from '../utils/get-table-sizes.js';
import { NodeRow } from './node-row.js';
import { NodeTableLayout } from './node-table-layout.js';
import styles from './node-table.module.css';

type NodeTableProps = {
  canLoadMore: boolean;
  drag: NodeDrag;
  emptyText: string;
  isLoadingMore: boolean;
  nodes: NodeView[];
  onAction: (action: NodeAction, nodes: NodeView[]) => void;
  onLoadMore: () => void;
  onSelect: (selection: Selection) => void;
  selectedIds: ReadonlySet<Key>;
  userId: string;
};

/**
 * Items in rows. Only the rows in view are on the page, so long folders stay fast.
 * A click selects, a double click or Enter opens. On a touch screen a tap opens,
 * and a long press starts a selection.
 */
export function NodeTable({
  canLoadMore,
  drag,
  emptyText,
  isLoadingMore,
  nodes,
  onAction,
  onLoadMore,
  onSelect,
  selectedIds,
  userId,
}: NodeTableProps): ReactElement {
  const { messages } = useFilegrove();
  const { ref, width } = useElementWidth<HTMLDivElement>();
  const columns = getNodeColumns((width ?? 0) / remToPixels(1));
  const [sizes] = useState(getTableSizes);
  const [isTouch, setIsTouch] = useState(false);
  // On a touch screen, a long press starts a selection and not a drag.
  const dragAndDropHooks = useRowDrag(nodes, drag, {
    isDisabled: isTouch,
    renderDragPreview: (items) => <DragPreview items={items} />,
  });

  /**
   * A double click also selects. After the preview, that would still hide the
   * buttons that add new items.
   */
  const openRow = useLatestCallback((node: NodeView): void => {
    if (node.type === 'file' && selectedIds.size === 1) {
      onSelect(new Set());
    }

    onAction('open', [node]);
  });

  return (
    <div
      className={styles.tableArea}
      onKeyDownCapture={(event) => {
        setIsTouch(false);
        scrollToFocusedRow(event);
      }}
      onPointerDownCapture={({ pointerType }) => {
        setIsTouch(pointerType === 'touch');
      }}
      ref={ref}
    >
      <Virtualizer
        layout={NodeTableLayout}
        layoutOptions={
          columns.length === 1 ? sizes.compactLayout : sizes.layout
        }
      >
        <Table
          aria-label={messages.itemsLabel}
          className={styles.table}
          dragAndDropHooks={dragAndDropHooks}
          onSelectionChange={onSelect}
          selectedKeys={selectedIds}
          // During a selection by touch, a tap adds or removes an item.
          selectionBehavior={
            isTouch && selectedIds.size > 0 ? 'toggle' : 'replace'
          }
          selectionMode="multiple"
        >
          <TableHeader className={styles.header}>
            <Column
              className={styles.column}
              minWidth={sizes.checkboxColumn}
              width={sizes.checkboxColumn}
            >
              <Checkbox slot="selection" />
            </Column>
            {columns.map((column) => (
              <Column
                className={styles.column}
                id={column}
                width={sizes.columns[column]}
                isRowHeader={column === 'name'}
                key={column}
              >
                {messages.columns[column]}
              </Column>
            ))}
            <Column
              className={styles.column}
              minWidth={sizes.menuColumn}
              width={sizes.menuColumn}
            >
              <VisuallyHidden>{messages.columnOfActions}</VisuallyHidden>
            </Column>
          </TableHeader>
          <TableBody renderEmptyState={() => <EmptyState text={emptyText} />}>
            <Collection
              dependencies={[columns, onAction, openRow, userId]}
              items={nodes}
            >
              {(node) => (
                <NodeRow
                  columns={columns}
                  node={node}
                  onAction={onAction}
                  onOpen={openRow}
                  userId={userId}
                />
              )}
            </Collection>
            <TableLoadMoreItem
              className={styles.loadMore}
              isLoading={isLoadingMore}
              onLoadMore={canLoadMore ? onLoadMore : undefined}
            >
              {messages.loading}
            </TableLoadMoreItem>
          </TableBody>
        </Table>
      </Virtualizer>
    </div>
  );
}

/**
 * React Aria scrolls to the focused row only after input from a keyboard, and
 * does not count shortcuts such as Control+End as that.
 */
function scrollToFocusedRow({ key }: KeyboardEvent): void {
  if (key === 'End' || key === 'Home') {
    setInteractionModality('keyboard');
  }
}
