import type { NodeView } from '@filegrove/sdk';
import { ChevronRight, Folder } from 'lucide-react';
import type { ReactElement } from 'react';
import { Button } from 'react-aria-components';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { useFolderDrop } from '../../drag-drop/index.js';
import { FolderLevel } from './folder-level.js';
import type { FolderLevelProps } from './folder-level.js';
import styles from './folder-tree.module.css';

type FolderBranchProps = Omit<FolderLevelProps, 'parentId'> & {
  folder: NodeView;
};

/** A folder, and what is inside it when it is open. Items can be dropped here. */
export function FolderBranch({
  folder: { id, name, role },
  ...level
}: FolderBranchProps): ReactElement {
  const { messages } = useFilegrove();
  const { drag, onOpenFolder, tree } = level;
  const { buttonRef, dropProps, isDropTarget } = useFolderDrop({
    drag: role === 'viewer' ? undefined : drag,
    folderId: id,
    takesFiles: true,
  });
  const isOpen = tree.isOpen(id);

  return (
    <>
      <div
        {...dropProps}
        className={styles.branch}
        data-current={id === tree.openFolderId || undefined}
        data-drop-target={isDropTarget || undefined}
      >
        <Button
          aria-expanded={isOpen}
          aria-label={messages.foldersIn(name)}
          className={styles.toggle}
          onPress={() => {
            tree.toggle(id);
          }}
        >
          <ChevronRight className={styles.chevron} />
        </Button>
        <Button
          aria-current={id === tree.openFolderId ? 'page' : undefined}
          className={styles.folder}
          onPress={() => {
            onOpenFolder(id);
          }}
          ref={buttonRef}
        >
          <Folder className={styles.icon} />
          <bdi className={styles.name}>{name}</bdi>
        </Button>
      </div>
      {isOpen && <FolderLevel {...level} parentId={id} />}
    </>
  );
}
