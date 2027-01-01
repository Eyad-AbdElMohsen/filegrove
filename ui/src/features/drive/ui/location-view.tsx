import type { NodeView } from '@filegrove/sdk';
import { useId, useState } from 'react';
import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import type { FilegroveLocation, NodeAction } from '../../../shared/types.js';
import { ErrorState } from '../../../shared/ui/error-state.js';
import { LoadingState } from '../../../shared/ui/loading-state.js';
import { isAccessLost } from '../../../shared/utils/is-access-lost.js';
import { NewFolderButton } from '../../create-folder/index.js';
import type { useDownload } from '../../downloads/index.js';
import type { NodeDrag } from '../../drag-drop/index.js';
import {
  NodeTable,
  SelectionBar,
  useSelection,
} from '../../file-list/index.js';
import { Breadcrumbs } from '../../folder-path/index.js';
import { useCanAddItems, useLocationNodes } from '../../items/index.js';
import { useMoveNodes } from '../../move/index.js';
import { PreviewDialog, useUserPreviewUrl } from '../../preview/index.js';
import type { OpenPreview } from '../../preview/index.js';
import { useStarChange } from '../../star/index.js';
import { useRestoreNodes, useTrashNodes } from '../../trash/index.js';
import { UploadButton, useAddDroppedFiles } from '../../uploads/index.js';
import type { OpenDialog } from '../types.js';
import { getEmptyText } from '../utils/get-empty-text.js';
import { getHomeSection } from '../utils/get-home-section.js';
import styles from './location-view.module.css';
import { NodeDialog } from './node-dialog.js';
import { SectionDetails } from './section-details.js';

type LocationViewProps = {
  location: FilegroveLocation;
  /** Gets each change that is sent from here, to explain it when it fails. */
  onChange: (change: Promise<unknown>) => void;
  onDownload: ReturnType<typeof useDownload>;
  onFocusTaken: () => void;
  onNavigate: (location: FilegroveLocation) => void;
  takesFocus: boolean;
  userId: string;
};

/** The items of a section or folder, or the results of a search. */
export function LocationView({
  location,
  onChange,
  onDownload,
  onFocusTaken,
  onNavigate,
  takesFocus,
  userId,
}: LocationViewProps): ReactElement {
  const { messages } = useFilegrove();
  const list = useLocationNodes(location);
  const nodes = isAccessLost(list.error) ? undefined : list.data;
  const { select, selectedIds, selectedNodes } = useSelection(nodes ?? []);

  const changeStar = useStarChange();
  const moveNodes = useMoveNodes();
  const trashNodes = useTrashNodes();
  const restoreNodes = useRestoreNodes();
  const addDroppedFiles = useAddDroppedFiles();
  const getPreviewUrl = useUserPreviewUrl();
  const canAddItems = useCanAddItems(location);
  const [preview, setPreview] = useState<OpenPreview | null>(null);
  const [dialog, setDialog] = useState<OpenDialog | null>(null);

  // Nothing of a place stays open when the user loses access to it.
  if (preview && isAccessLost(list.error)) {
    setPreview(null);
  }

  const drag: NodeDrag = {
    // Browsers change types to lower case.
    dragType: `filegrove-${useId()}`.toLowerCase(),
    moveNodes: (nodeIds, destinationId) => {
      if (nodeIds.length > 0) {
        onChange(moveNodes.mutateAsync({ nodeIds, destinationId }));
      }
    },
    openFolderId: canAddItems ? (location.folderId ?? null) : undefined,
    addDroppedFiles: (items, folderId) => {
      onChange(addDroppedFiles(items, folderId));
    },
  };

  function retry(): void {
    void (list.isFetchNextPageError ? list.fetchNextPage() : list.refetch());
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

  function runAction(action: NodeAction, actionNodes: NodeView[]): void {
    const [firstNode] = actionNodes;

    if (!firstNode) {
      return;
    }

    switch (action) {
      case 'open':
        open(firstNode);
        break;

      case 'download':
        onChange(onDownload(actionNodes));
        break;

      case 'star':
      case 'unstar':
        onChange(
          changeStar({ isStarred: action === 'star', nodeId: firstNode.id }),
        );
        break;

      case 'trash':
        onChange(trashNodes.mutateAsync(actionNodes.map(({ id }) => id)));
        break;

      case 'restore':
        onChange(restoreNodes.mutateAsync(actionNodes.map(({ id }) => id)));
        break;

      default:
        setDialog({ action, nodes: actionNodes });
        break;
    }
  }

  return (
    <div className={styles.view}>
      <div className={styles.header}>
        <Breadcrumbs
          drag={drag}
          location={location}
          onFocusTaken={onFocusTaken}
          onNavigate={onNavigate}
          takesFocus={takesFocus}
        />
        {canAddItems && selectedNodes.length === 0 && (
          <div className={styles.addButtons}>
            <NewFolderButton parentId={location.folderId ?? null} />
            <UploadButton folderId={location.folderId ?? null} />
          </div>
        )}
        {selectedNodes.length > 0 && (
          <SelectionBar
            nodes={selectedNodes}
            onAction={runAction}
            onClear={() => {
              select(new Set());
            }}
          />
        )}
      </div>
      {!location.search && !location.folderId && (
        <SectionDetails section={location.section} />
      )}
      {nodes && (
        <NodeTable
          // A refresh that is under way would be cancelled by the next page.
          canLoadMore={list.hasNextPage && !list.isFetching && !list.error}
          drag={drag}
          emptyText={getEmptyText(location, messages)}
          isLoadingMore={list.isFetchingNextPage}
          nodes={nodes}
          onAction={runAction}
          onLoadMore={() => void list.fetchNextPage()}
          onSelect={select}
          selectedIds={selectedIds}
          userId={userId}
        />
      )}
      {dialog && (
        <NodeDialog
          {...dialog}
          onClose={() => {
            setDialog(null);
          }}
        />
      )}
      {preview && (
        <PreviewDialog
          {...preview}
          onClose={() => {
            setPreview(null);
          }}
          getUrl={getPreviewUrl}
          onDownload={(fileId) => onDownload([{ id: fileId, type: 'file' }])}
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
