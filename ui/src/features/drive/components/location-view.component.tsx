import type { ReactElement } from 'react';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { isAccessLost } from '../../../api/utilities/is-access-lost.utility.js';
import { ErrorState } from '../../../common/components/error-state.component.js';
import { LoadingState } from '../../../common/components/loading-state.component.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import type { FilegroveLocation } from '../../../types/filegrove-location.type.js';
import { useLocationNodes } from '../hooks/use-location-nodes.hook.js';
import { useSelection } from '../hooks/use-selection.hook.js';
import type { NodeAction } from '../types/node-action.type.js';
import type { StarChange } from '../types/star-change.type.js';
import { getHomeSection } from '../utilities/get-home-section.utility.js';
import { Breadcrumbs } from './breadcrumbs.component.js';
import styles from './location-view.module.css';
import { NodeTable } from './node-table.component.js';
import { SelectionBar } from './selection-bar.component.js';

/** The items of a section or folder, or the results of a search. */
export function LocationView({
  location,
  onChangeStar,
  onFocusTaken,
  onNavigate,
  takesFocus,
  userId,
}: {
  location: FilegroveLocation;
  onChangeStar: (change: StarChange) => void;
  onFocusTaken: () => void;
  onNavigate: (location: FilegroveLocation) => void;
  takesFocus: boolean;
  userId: string;
}): ReactElement {
  const { messages } = useFilegrove();
  const list = useLocationNodes(location);
  const nodes = isAccessLost(list.error) ? undefined : list.data;
  const { select, selectedIds, selectedNodes } = useSelection(nodes ?? []);

  function retry(): void {
    void (list.isFetchNextPageError ? list.fetchNextPage() : list.refetch());
  }

  function runAction(
    action: NodeAction,
    node: Schemas['NodeViewResponseDto'],
  ): void {
    switch (action) {
      case 'open':
        onNavigate({ section: getHomeSection(node), folderId: node.id });
        break;

      case 'star':
      case 'unstar':
        onChangeStar({ isStarred: action === 'star', nodeId: node.id });
        break;
    }
  }

  function getEmptyText(): string {
    if (location.search) {
      return messages.emptySearch;
    }

    return location.folderId
      ? messages.emptyFolder
      : messages.emptySections[location.section];
  }

  return (
    <div className={styles.view}>
      <div className={styles.header}>
        <Breadcrumbs
          location={location}
          onFocusTaken={onFocusTaken}
          onNavigate={onNavigate}
          takesFocus={takesFocus}
        />
        {selectedNodes.length > 0 && (
          <SelectionBar
            count={selectedNodes.length}
            onClear={() => {
              select(new Set());
            }}
          />
        )}
      </div>
      {nodes && (
        <NodeTable
          // A refresh that is under way would be cancelled by the next page.
          canLoadMore={list.hasNextPage && !list.isFetching && !list.error}
          emptyText={getEmptyText()}
          isLoadingMore={list.isFetchingNextPage}
          nodes={nodes}
          onAction={runAction}
          onLoadMore={() => void list.fetchNextPage()}
          onSelect={select}
          selectedIds={selectedIds}
          userId={userId}
        />
      )}
      {list.error ? (
        <ErrorState error={list.error} onRetry={retry} />
      ) : (
        !nodes && <LoadingState />
      )}
    </div>
  );
}
