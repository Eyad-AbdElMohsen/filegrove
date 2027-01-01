import type { NodeView } from '@filegrove/sdk';
import type { UseInfiniteQueryResult } from '@tanstack/react-query';
import type { FilegroveLocation } from '../../../shared/types.js';
import { isAccessLost } from '../../../shared/utils/is-access-lost.js';
import { useArrangedNodes, useArrangement } from '../../arranging/index.js';
import type { Arrangement } from '../../arranging/index.js';
import { usePaste } from '../../clipboard/index.js';
import type { Paste } from '../../clipboard/index.js';
import type { DownloadNodes } from '../../downloads/index.js';
import type { NodeDrag } from '../../drag-drop/index.js';
import { useSelection } from '../../file-list/index.js';
import type { NodeSelection } from '../../file-list/index.js';
import { useCanAddItems, useLocationNodes } from '../../items/index.js';
import { useItemActions } from './use-item-actions.js';
import type { ItemActions } from './use-item-actions.js';
import { usePlaceDrag } from './use-place-drag.js';

type LocationViewOptions = {
  location: FilegroveLocation;
  onChange: (change: Promise<unknown>) => void;
  onDownload: DownloadNodes;
  onNavigate: (location: FilegroveLocation) => void;
};

export type LocationViewState = ItemActions & {
  arrangement: Arrangement;
  canAddItems: boolean;
  drag: NodeDrag;
  list: UseInfiniteQueryResult<NodeView[]>;

  /** Undefined until they are loaded, and after the user has lost access. */
  nodes: NodeView[] | undefined;
  pasting: Paste;
  selection: NodeSelection;
};

/** Everything that an open place needs: its items, and what happens to them. */
export function useLocationView({
  location,
  onChange,
  onDownload,
  onNavigate,
}: LocationViewOptions): LocationViewState {
  const list = useLocationNodes(location);
  const arrangement = useArrangement(location);
  const arrangedNodes = useArrangedNodes(list, arrangement);
  const hasLostAccess = isAccessLost(list.error);
  const nodes = hasLostAccess ? undefined : arrangedNodes;
  const selection = useSelection(nodes ?? []);
  const canAddItems = useCanAddItems(location);
  const actions = useItemActions({
    hasLostAccess,
    nodes,
    onChange,
    onDownload,
    onNavigate,
    selectedNodes: selection.selectedNodes,
  });
  const drag = usePlaceDrag({ canAddItems, location, onChange });

  return {
    ...actions,
    arrangement,
    canAddItems,
    drag,
    list,
    nodes,
    pasting: usePaste(drag.openFolderId, onChange),
    selection,
  };
}
