import type { NodeView } from '@filegrove/sdk';
import type { UseInfiniteQueryResult } from '@tanstack/react-query';
import { useState } from 'react';
import type { FilegroveLocation, NodeAction } from '../../../shared/types.js';
import { isAccessLost } from '../../../shared/utils/is-access-lost.js';
import type { DownloadNodes } from '../../downloads/index.js';
import type { NodeDrag } from '../../drag-drop/index.js';
import { useSelection } from '../../file-list/index.js';
import type { NodeSelection } from '../../file-list/index.js';
import { useCanAddItems, useLocationNodes } from '../../items/index.js';
import type { OpenPreview } from '../../preview/index.js';
import type { OpenDialog } from '../types.js';
import { getHomeSection } from '../utils/get-home-section.js';
import { usePlaceDrag } from './use-place-drag.js';
import { useRunAction } from './use-run-action.js';

type LocationViewOptions = {
  location: FilegroveLocation;
  onChange: (change: Promise<unknown>) => void;
  onDownload: DownloadNodes;
  onNavigate: (location: FilegroveLocation) => void;
};

export type LocationViewState = {
  canAddItems: boolean;
  closeDialog: () => void;
  closePreview: () => void;
  dialog: OpenDialog | null;
  drag: NodeDrag;
  list: UseInfiniteQueryResult<NodeView[]>;

  /** Undefined until they are loaded, and after the user has lost access. */
  nodes: NodeView[] | undefined;
  preview: OpenPreview | null;
  runAction: (action: NodeAction, nodes: NodeView[]) => void;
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
  const hasLostAccess = isAccessLost(list.error);
  const nodes = hasLostAccess ? undefined : list.data;
  const selection = useSelection(nodes ?? []);
  const canAddItems = useCanAddItems(location);
  const drag = usePlaceDrag({ canAddItems, location, onChange });
  const [preview, setPreview] = useState<OpenPreview | null>(null);
  const [dialog, setDialog] = useState<OpenDialog | null>(null);
  const runAction = useRunAction({
    onAsk: setDialog,
    onChange,
    onDownload,
    onOpen: open,
  });

  // Nothing of a place stays open when the user loses access to it.
  if (preview && hasLostAccess) {
    setPreview(null);
  }

  function open(node: NodeView): void {
    if (node.type === 'folder') {
      onNavigate({ section: getHomeSection(node), folderId: node.id });
    } else {
      setPreview({
        files: nodes?.filter(({ type }) => type === 'file') ?? [],
        firstFileId: node.id,
      });
    }
  }

  return {
    canAddItems,
    closeDialog: () => {
      setDialog(null);
    },
    closePreview: () => {
      setPreview(null);
    },
    dialog,
    drag,
    list,
    nodes,
    preview,
    runAction,
    selection,
  };
}
