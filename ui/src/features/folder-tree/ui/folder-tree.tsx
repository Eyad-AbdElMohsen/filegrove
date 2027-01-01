import { ChevronRight } from 'lucide-react';
import type { ReactElement, ReactNode } from 'react';
import { Button } from 'react-aria-components';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import type { NodeDrag } from '../../drag-drop/index.js';
import { useFolderTree } from '../hooks/use-folder-tree.js';
import { FolderLevel } from './folder-level.js';
import styles from './folder-tree.module.css';

type FolderTreeProps = {
  /** The way to the top of the drive, which the folders open under. */
  children: ReactNode;
  drag: NodeDrag;
  onOpenFolder: (folderId: string) => void;
  /** The folder on screen. */
  openFolderId: string | undefined;
};

/** The folders of the user inside each other. Each level loads when it opens. */
export function FolderTree({
  children,
  drag,
  onOpenFolder,
  openFolderId,
}: FolderTreeProps): ReactElement {
  const { messages } = useFilegrove();
  const tree = useFolderTree(openFolderId);

  return (
    <nav aria-label={messages.folders} className={styles.tree}>
      <div className={styles.root}>
        {children}
        <Button
          aria-expanded={tree.isShown}
          aria-label={messages.folders}
          className={styles.rootToggle}
          onPress={() => {
            tree.setIsShown(!tree.isShown);
          }}
        >
          <ChevronRight className={styles.chevron} />
        </Button>
      </div>
      {tree.isShown && (
        <FolderLevel
          drag={drag}
          onOpenFolder={onOpenFolder}
          parentId={undefined}
          tree={tree}
        />
      )}
    </nav>
  );
}
