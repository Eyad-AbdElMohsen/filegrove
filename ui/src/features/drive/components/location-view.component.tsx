import { useId, useState } from 'react';
import type { ReactElement } from 'react';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { isAccessLost } from '../../../api/utilities/is-access-lost.utility.js';
import { ErrorState } from '../../../common/components/error-state.component.js';
import { LoadingState } from '../../../common/components/loading-state.component.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import type { FilegroveLocation } from '../../../types/filegrove-location.type.js';
import type { useDownload } from '../../downloads/hooks/use-download.hook.js';
import { NewFolderButton } from '../../organizing/components/new-folder-button.component.js';
import { useMoveNodes } from '../../organizing/hooks/use-move-nodes.hook.js';
import { PreviewDialog } from '../../preview/components/preview-dialog.component.js';
import { useUserPreviewUrl } from '../../preview/hooks/use-user-preview-url.hook.js';
import type { OpenPreview } from '../../preview/types/open-preview.type.js';
import { useRestoreNodes } from '../../trash/hooks/use-restore-nodes.hook.js';
import { useTrashNodes } from '../../trash/hooks/use-trash-nodes.hook.js';
import { UploadButton } from '../../uploads/components/upload-button.component.js';
import { useAddDroppedFiles } from '../../uploads/hooks/use-add-dropped-files.hook.js';
import { useCanAddItems } from '../hooks/use-can-add-items.hook.js';
import { useLocationNodes } from '../hooks/use-location-nodes.hook.js';
import { useSelection } from '../hooks/use-selection.hook.js';
import { useStarChange } from '../hooks/use-star-change.hook.js';
import type { NodeAction } from '../types/node-action.type.js';
import type { NodeDrag } from '../types/node-drag.type.js';
import type { OpenDialog } from '../types/open-dialog.type.js';
import { getEmptyText } from '../utilities/get-empty-text.utility.js';
import { getHomeSection } from '../utilities/get-home-section.utility.js';
import { Breadcrumbs } from './breadcrumbs.component.js';
import styles from './location-view.module.css';
import { NodeDialog } from './node-dialog.component.js';
import { NodeTable } from './node-table.component.js';
import { SectionDetails } from './section-details.component.js';
import { SelectionBar } from './selection-bar.component.js';

/** The items of a section or folder, or the results of a search. */
export function LocationView({
  location,
  onChange,
  onDownload,
  onFocusTaken,
  onNavigate,
  takesFocus,
  userId,
}: {
  location: FilegroveLocation;
  /** Gets each change that is sent from here, to explain it when it fails. */
  onChange: (change: Promise<unknown>) => void;
  onDownload: ReturnType<typeof useDownload>;
  onFocusTaken: () => void;
  onNavigate: (location: FilegroveLocation) => void;
  takesFocus: boolean;
  userId: string;
}): ReactElement {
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

  function open(node: Schemas['NodeViewResponseDto']): void {
    if (node.type === 'folder') {
      onNavigate({ section: getHomeSection(node), folderId: node.id });
    } else {
      setPreview({
        files: nodes?.filter(({ type }) => type === 'file') ?? [],
        firstFileId: node.id,
      });
    }
  }

  function runAction(
    action: NodeAction,
    actionNodes: Schemas['NodeViewResponseDto'][],
  ): void {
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
