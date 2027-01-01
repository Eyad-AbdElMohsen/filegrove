import type { NodeView } from '@filegrove/sdk';
import type { UseInfiniteQueryResult } from '@tanstack/react-query';
import { useState } from 'react';
import type { ReactElement } from 'react';
import { Table, Virtualizer } from 'react-aria-components';
import type { Key, Selection } from 'react-aria-components';
import { useElementWidth } from '../../../shared/hooks/use-element-width.js';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import type { NodeAction } from '../../../shared/types.js';
import { remToPixels } from '../../../shared/utils/rem-to-pixels.js';
import type { Arrangement } from '../../arranging/index.js';
import { DragPreview, useRowDrag } from '../../drag-drop/index.js';
import type { NodeDrag } from '../../drag-drop/index.js';
import { useOpenItem } from '../hooks/use-open-item.js';
import { useTableSort } from '../hooks/use-table-sort.js';
import { useTouchInput } from '../hooks/use-touch-input.js';
import { getNodeColumns } from '../utils/get-node-columns.js';
import { getTableSizes } from '../utils/get-table-sizes.js';
import { NodeTableBody } from './node-table-body.js';
import { NodeTableHeader } from './node-table-header.js';
import { NodeTableLayout } from './node-table-layout.js';
import styles from './node-table.module.css';

type NodeTableProps = {
  arrangement: Arrangement;
  drag: NodeDrag;
  emptyText: string;
  list: UseInfiniteQueryResult<NodeView[]>;
  nodes: NodeView[];
  onAction: (action: NodeAction, nodes: NodeView[]) => void;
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
  arrangement,
  drag,
  onSelect,
  selectedIds,
  ...rows
}: NodeTableProps): ReactElement {
  const { messages } = useFilegrove();
  const { ref, width } = useElementWidth<HTMLDivElement>();
  const columns = getNodeColumns((width ?? 0) / remToPixels(1));
  const tableSort = useTableSort(arrangement);
  const [sizes] = useState(getTableSizes);
  const { inputHandlers, isTouch } = useTouchInput();
  const dragAndDropHooks = useRowDrag(rows.nodes, drag, {
    // On a touch screen, a long press starts a selection and not a drag.
    isDisabled: isTouch,
    renderDragPreview: (items) => <DragPreview items={items} />,
  });

  const openRow = useOpenItem({
    onAction: rows.onAction,
    onSelect,
    selectedIds,
  });

  return (
    <div className={styles.tableArea} {...inputHandlers} ref={ref}>
      <Virtualizer
        layout={NodeTableLayout}
        layoutOptions={
          columns.length === 1 ? sizes.compactLayout : sizes.layout
        }
      >
        <Table
          {...tableSort}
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
          <NodeTableHeader columns={columns} sizes={sizes} />
          <NodeTableBody {...rows} columns={columns} onOpen={openRow} />
        </Table>
      </Virtualizer>
    </div>
  );
}
