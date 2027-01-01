import type { NodeView } from '@filegrove/sdk';
import type { UseInfiniteQueryResult } from '@tanstack/react-query';
import { useState } from 'react';
import type { ReactElement } from 'react';
import {
  Collection,
  GridLayout,
  GridList,
  GridListLoadMoreItem,
  Virtualizer,
} from 'react-aria-components';
import type { Key, Selection } from 'react-aria-components';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import type { NodeAction } from '../../../shared/types.js';
import { EmptyState } from '../../../shared/ui/empty-state.js';
import { DragPreview, useRowDrag } from '../../drag-drop/index.js';
import type { NodeDrag } from '../../drag-drop/index.js';
import { useOpenItem } from '../hooks/use-open-item.js';
import { useTouchInput } from '../hooks/use-touch-input.js';
import { getCardSizes } from './get-card-sizes.js';
import { NodeCard } from './node-card.js';
import styles from './node-grid.module.css';

type NodeGridProps = {
  drag: NodeDrag;
  emptyText: string;
  list: UseInfiniteQueryResult<NodeView[]>;
  nodes: NodeView[];
  onAction: (action: NodeAction, nodes: NodeView[]) => void;
  onSelect: (selection: Selection) => void;
  selectedIds: ReadonlySet<Key>;
  userId: string;
};

/** Items as cards. It selects, opens and drags like the rows of the table. */
export function NodeGrid({
  drag,
  emptyText,
  list,
  nodes,
  onAction,
  onSelect,
  selectedIds,
}: NodeGridProps): ReactElement {
  const { messages } = useFilegrove();
  const [layoutOptions] = useState(getCardSizes);
  const { inputHandlers, isTouch } = useTouchInput();
  const dragAndDropHooks = useRowDrag(nodes, drag, {
    isDisabled: isTouch,
    renderDragPreview: (items) => <DragPreview items={items} />,
  });

  const open = useOpenItem({ onAction, onSelect, selectedIds });

  return (
    <div className={styles.area} {...inputHandlers}>
      <Virtualizer layout={GridLayout} layoutOptions={layoutOptions}>
        <GridList
          aria-label={messages.itemsLabel}
          className={styles.grid}
          dragAndDropHooks={dragAndDropHooks}
          layout="grid"
          onSelectionChange={onSelect}
          renderEmptyState={() => <EmptyState text={emptyText} />}
          selectedKeys={selectedIds}
          selectionBehavior={
            isTouch && selectedIds.size > 0 ? 'toggle' : 'replace'
          }
          selectionMode="multiple"
        >
          <Collection dependencies={[onAction, open]} items={nodes}>
            {(node) => (
              <NodeCard node={node} onAction={onAction} onOpen={open} />
            )}
          </Collection>
          <MoreCards list={list} />
        </GridList>
      </Virtualizer>
    </div>
  );
}

/** Loads the next page when the end of the cards comes into view. */
function MoreCards({ list }: Pick<NodeGridProps, 'list'>): ReactElement {
  const { messages } = useFilegrove();
  // A refresh that is under way would be cancelled by the next page.
  const canLoadMore = list.hasNextPage && !list.isFetching && !list.error;

  return (
    <GridListLoadMoreItem
      isLoading={list.isFetchingNextPage}
      onLoadMore={canLoadMore ? () => void list.fetchNextPage() : undefined}
    >
      {messages.loading}
    </GridListLoadMoreItem>
  );
}
