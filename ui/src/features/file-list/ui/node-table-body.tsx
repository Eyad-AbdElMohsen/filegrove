import type { NodeView } from '@filegrove/sdk';
import type { UseInfiniteQueryResult } from '@tanstack/react-query';
import type { ReactElement } from 'react';
import {
  Collection,
  TableBody,
  TableLoadMoreItem,
} from 'react-aria-components';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import type { NodeAction, NodeColumn } from '../../../shared/types.js';
import { EmptyState } from '../../../shared/ui/empty-state.js';
import { NodeRow } from './node-row.js';
import styles from './node-table.module.css';

type NodeTableBodyProps = {
  columns: NodeColumn[];
  emptyText: string;
  list: UseInfiniteQueryResult<NodeView[]>;
  nodes: NodeView[];
  onAction: (action: NodeAction, nodes: NodeView[]) => void;
  onOpen: (node: NodeView) => void;
  userId: string;
};

/** The rows. The end of them loads the next page when it comes into view. */
export function NodeTableBody({
  columns,
  emptyText,
  list,
  nodes,
  onAction,
  onOpen,
  userId,
}: NodeTableBodyProps): ReactElement {
  const { messages } = useFilegrove();
  // A refresh that is under way would be cancelled by the next page.
  const canLoadMore = list.hasNextPage && !list.isFetching && !list.error;

  return (
    <TableBody renderEmptyState={() => <EmptyState text={emptyText} />}>
      <Collection
        dependencies={[columns, onAction, onOpen, userId]}
        items={nodes}
      >
        {(node) => (
          <NodeRow
            columns={columns}
            node={node}
            onAction={onAction}
            onOpen={onOpen}
            userId={userId}
          />
        )}
      </Collection>
      <TableLoadMoreItem
        className={styles.loadMore}
        isLoading={list.isFetchingNextPage}
        onLoadMore={canLoadMore ? () => void list.fetchNextPage() : undefined}
      >
        {messages.loading}
      </TableLoadMoreItem>
    </TableBody>
  );
}
