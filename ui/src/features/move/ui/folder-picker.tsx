import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import type { FilegroveLocation } from '../../../shared/types.js';
import { Button } from '../../../shared/ui/button.js';
import { ListState } from '../../../shared/ui/list-state.js';
import { NodeIcon } from '../../items/index.js';
import { useFolders } from '../hooks/use-folders.js';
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
  const { canHaveMore, folders, list } = useFolders(location);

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
      <ListState hasItems={folders !== undefined} list={list} />
    </div>
  );
}
