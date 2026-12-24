import type { ReactElement } from 'react';
import { isAccessLost } from '../../../api/utilities/is-access-lost.utility.js';
import { ErrorState } from '../../../common/components/error-state.component.js';
import { LoadingState } from '../../../common/components/loading-state.component.js';
import { useFolderNodes } from '../hooks/use-folder-nodes.hook.js';
import { useSelection } from '../hooks/use-selection.hook.js';
import { Breadcrumbs } from './breadcrumbs.component.js';
import styles from './folder-view.module.css';
import { NodeTable } from './node-table.component.js';
import { SelectionBar } from './selection-bar.component.js';

/** A folder, or the drive itself when `folderId` is null. */
export function FolderView({
  folderId,
  isFocusedOnMount,
  onOpenFolder,
  userId,
}: {
  folderId: string | null;
  isFocusedOnMount: boolean;
  onOpenFolder: (folderId: string | null) => void;
  userId: string;
}): ReactElement {
  const folder = useFolderNodes(folderId);
  const nodes = isAccessLost(folder.error) ? undefined : folder.data;
  const { select, selectedIds, selectedNodes } = useSelection(nodes ?? []);

  function retry(): void {
    void (folder.isFetchNextPageError
      ? folder.fetchNextPage()
      : folder.refetch());
  }

  return (
    <div className={styles.view}>
      <div className={styles.header}>
        <Breadcrumbs
          folderId={folderId}
          isFocusedOnMount={isFocusedOnMount}
          onOpenFolder={onOpenFolder}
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
          canLoadMore={
            folder.hasNextPage && !folder.isFetching && !folder.error
          }
          isLoadingMore={folder.isFetchingNextPage}
          nodes={nodes}
          onLoadMore={() => void folder.fetchNextPage()}
          onOpenFolder={onOpenFolder}
          onSelect={select}
          selectedIds={selectedIds}
          userId={userId}
        />
      )}
      {folder.error ? (
        <ErrorState error={folder.error} onRetry={retry} />
      ) : (
        !nodes && <LoadingState />
      )}
    </div>
  );
}
