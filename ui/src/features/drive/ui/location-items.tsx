import type { NodeView } from '@filegrove/sdk';
import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { NodeGrid, NodeTable } from '../../file-list/index.js';
import type { ViewMode } from '../../file-list/index.js';
import type { LocationViewState } from '../hooks/use-location-view.js';
import { PlaceMenu } from './place-menu.js';

type LocationItemsProps = {
  emptyText: string;
  /** Null for a section. */
  folderId: string | null;
  nodes: NodeView[];
  userId: string;
  view: LocationViewState;
  viewMode: ViewMode;
};

/** The items of the open place, with the menus of the right button. */
export function LocationItems({
  emptyText,
  folderId,
  nodes,
  userId,
  view,
  viewMode,
}: LocationItemsProps): ReactElement {
  const { messages } = useFilegrove();
  const { arrangement, list } = view;
  const filterText = list.hasNextPage ? messages.loading : messages.emptyFilter;
  const Items = viewMode === 'grid' ? NodeGrid : NodeTable;

  return (
    <PlaceMenu folderId={folderId} nodes={nodes} view={view}>
      <Items
        arrangement={arrangement}
        drag={view.drag}
        emptyText={arrangement.filter === 'all' ? emptyText : filterText}
        list={list}
        nodes={nodes}
        onAction={view.runAction}
        onSelect={view.selection.select}
        selectedIds={view.selection.selectedIds}
        userId={userId}
      />
    </PlaceMenu>
  );
}
