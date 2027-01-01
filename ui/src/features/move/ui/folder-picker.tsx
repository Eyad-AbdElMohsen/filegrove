import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import type { FilegroveLocation } from '../../../shared/types.js';
import { Button } from '../../../shared/ui/button.js';
import { ErrorState } from '../../../shared/ui/error-state.js';
import { LoadingState } from '../../../shared/ui/loading-state.js';
import { isAccessLost } from '../../../shared/utils/is-access-lost.js';
import { NodeIcon, useLocationNodes } from '../../items/index.js';
import styles from './folder-picker.module.css';

type FolderPickerProps = {
  location: FilegroveLocation;
  /** A folder cannot move into itself. */
  movingIds: string[];
  onOpenFolder: (folderId: string) => void;
};

/** The folders in a place, to open one of them. */
export function FolderPicker({
  location,
  movingIds,
  onOpenFolder,
}: FolderPickerProps): ReactElement {
  const { messages } = useFilegrove();
  const list = useLocationNodes(location);
  const nodes = isAccessLost(list.error) ? undefined : list.data;
  const folders = nodes?.filter(({ type }) => type === 'folder');

  // Core lists folders first, so after a file there are no more of them. Only
  // what others share is listed by time.
  const canHaveMore =
    list.hasNextPage &&
    (location.folderId === undefined && location.section === 'sharedWithMe'
      ? true
      : nodes?.at(-1)?.type === 'folder');

  return (
    <div className={styles.picker}>
      {folders?.length === 0 && !canHaveMore && (
        <p className={styles.empty}>{messages.noFolders}</p>
      )}
      <ul>
        {folders?.map(({ id, mimeType, name, type }) => (
          <li key={id}>
            <Button
              isDisabled={movingIds.includes(id)}
              variant="quiet"
              onPress={() => {
                onOpenFolder(id);
              }}
            >
              <span className={styles.folder}>
                <NodeIcon mimeType={mimeType} type={type} />
                <bdi className={styles.name}>{name}</bdi>
              </span>
            </Button>
          </li>
        ))}
      </ul>
      {canHaveMore && !list.error && (
        <Button
          isPending={list.isFetching}
          onPress={() => void list.fetchNextPage()}
        >
          {messages.showMore}
        </Button>
      )}
      {list.error ? (
        <ErrorState
          error={list.error}
          onRetry={() => {
            void (list.isFetchNextPageError
              ? list.fetchNextPage()
              : list.refetch());
          }}
        />
      ) : (
        !nodes && <LoadingState />
      )}
    </div>
  );
}
