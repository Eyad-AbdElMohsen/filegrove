import { useState } from 'react';
import type { KeyboardEvent, ReactElement } from 'react';
import { VisuallyHidden } from 'react-aria';
import {
  Collection,
  Column,
  setInteractionModality,
  Table,
  TableBody,
  TableHeader,
  TableLoadMoreItem,
  Virtualizer,
} from 'react-aria-components';
import type { Key, Selection } from 'react-aria-components';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { Checkbox } from '../../../common/components/checkbox.component.js';
import { useElementWidth } from '../../../common/hooks/use-element-width.hook.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import { NodeTableLayout } from '../layouts/node-table.layout.js';
import { useRowDrag } from '../hooks/use-row-drag.hook.js';
import type { NodeAction } from '../types/node-action.type.js';
import type { NodeDrag } from '../types/node-drag.type.js';
import { getNodeColumns } from '../utilities/get-node-columns.utility.js';
import { NodeRow } from './node-row.component.js';
import styles from './node-table.module.css';

const ROW_HEIGHT = 44;

/** Room for the details below the name. */
const COMPACT_ROW_HEIGHT = 56;

const HEADING_HEIGHT = 36;

const LAYOUT = {
  headingHeight: HEADING_HEIGHT,
  loaderHeight: ROW_HEIGHT,
  rowHeight: ROW_HEIGHT,
};

const COMPACT_LAYOUT = { ...LAYOUT, rowHeight: COMPACT_ROW_HEIGHT };

const COLUMN_WIDTHS = {
  name: '3fr',
  owner: '1fr',
  updatedAt: 144,
  size: 112,
} as const;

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
}: {
  canLoadMore: boolean;
  drag: NodeDrag;
  emptyText: string;
  isLoadingMore: boolean;
  nodes: Schemas['NodeViewResponseDto'][];
  onAction: (
    action: NodeAction,
    nodes: Schemas['NodeViewResponseDto'][],
  ) => void;
  onLoadMore: () => void;
  onSelect: (selection: Selection) => void;
  selectedIds: ReadonlySet<Key>;
  userId: string;
}): ReactElement {
  const { messages } = useFilegrove();
  const { ref, width } = useElementWidth<HTMLDivElement>();
  const columns = getNodeColumns(width ?? 0);
  const [isTouch, setIsTouch] = useState(false);
  // On a touch screen, a long press starts a selection and not a drag.
  const dragAndDropHooks = useRowDrag(nodes, drag, isTouch);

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
        layoutOptions={columns.length === 1 ? COMPACT_LAYOUT : LAYOUT}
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
            <Column className={styles.column} minWidth={44} width={44}>
              <Checkbox slot="selection" />
            </Column>
            {columns.map((column) => (
              <Column
                className={styles.column}
                id={column}
                width={COLUMN_WIDTHS[column]}
                isRowHeader={column === 'name'}
                key={column}
              >
                {messages.columns[column]}
              </Column>
            ))}
            <Column className={styles.column} minWidth={52} width={52}>
              <VisuallyHidden>{messages.columnOfActions}</VisuallyHidden>
            </Column>
          </TableHeader>
          <TableBody
            renderEmptyState={() => <p className={styles.empty}>{emptyText}</p>}
          >
            <Collection
              dependencies={[columns, onAction, userId]}
              items={nodes}
            >
              {(node) => (
                <NodeRow
                  columns={columns}
                  node={node}
                  onAction={onAction}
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
