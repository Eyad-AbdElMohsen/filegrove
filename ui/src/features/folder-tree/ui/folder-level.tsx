import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { Button } from '../../../shared/ui/button.js';
import type { NodeDrag } from '../../drag-drop/index.js';
import { useFolders } from '../../items/index.js';
import type { FolderTreeState } from '../hooks/use-folder-tree.js';
import { FolderBranch } from './folder-branch.js';
import styles from './folder-tree.module.css';

export type FolderLevelProps = {
  drag: NodeDrag;
  onOpenFolder: (folderId: string) => void;
  /** Undefined for the top of the drive. */
  parentId: string | undefined;
  tree: FolderTreeState;
};

/** The folders inside one folder. */
export function FolderLevel({
  parentId,
  ...branch
}: FolderLevelProps): ReactElement {
  const { messages } = useFilegrove();
  const { canHaveMore, folders, list } = useFolders({
    section: 'myFiles',
    folderId: parentId,
  });

  if (!folders) {
    return list.error ? (
      <Button onPress={() => void list.refetch()} variant="quiet">
        {messages.retry}
      </Button>
    ) : (
      <p className={styles.note}>{messages.loading}</p>
    );
  }

  if (folders.length === 0 && !canHaveMore) {
    return <p className={styles.note}>{messages.noFolders}</p>;
  }

  return (
    <>
      <ul className={styles.level}>
        {folders.map((folder) => (
          <li key={folder.id}>
            <FolderBranch {...branch} folder={folder} />
          </li>
        ))}
      </ul>
      {canHaveMore && (
        <Button
          isPending={list.isFetching}
          onPress={() => void list.fetchNextPage()}
          variant="quiet"
        >
          {messages.showMore}
        </Button>
      )}
    </>
  );
}
