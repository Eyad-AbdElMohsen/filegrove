import type { PublicNode } from '@filegrove/sdk';
import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import type { FilegroveSharedProps } from '../../../shared/types.js';
import { Button } from '../../../shared/ui/button.js';
import styles from './shared-folder.module.css';
import { SharedPath } from './shared-path.js';

type SharedFolderHeaderProps = Pick<FilegroveSharedProps, 'onOpenFolder'> & {
  folder: PublicNode;
  /** From the folder of the link to the one that is open. */
  folders: PublicNode[];
  onOpen: (depth: number) => void;
};

/** The way to the open folder, and the button that opens it in the app. */
export function SharedFolderHeader({
  folder,
  folders,
  onOpen,
  onOpenFolder,
}: SharedFolderHeaderProps): ReactElement {
  const { messages } = useFilegrove();

  return (
    <div className={styles.header}>
      <SharedPath folders={folders} onOpen={onOpen} />
      {onOpenFolder && (
        <Button
          onPress={() => {
            onOpenFolder(folder.id);
          }}
        >
          {messages.openInDrive}
        </Button>
      )}
    </div>
  );
}
