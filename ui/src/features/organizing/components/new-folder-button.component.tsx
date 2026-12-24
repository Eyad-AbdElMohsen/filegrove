import { FolderPlus } from 'lucide-react';
import { useState } from 'react';
import type { ReactElement } from 'react';
import { Button } from '../../../common/components/button.component.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import { useCreateFolder } from '../hooks/use-create-folder.hook.js';
import { NameDialog } from './name-dialog.component.js';
import styles from './new-folder-button.module.css';

export function NewFolderButton({
  parentId,
}: {
  /** Null creates the folder at the top of the user's own drive. */
  parentId: string | null;
}): ReactElement {
  const { messages } = useFilegrove();
  const [isOpen, setIsOpen] = useState(false);
  const createFolder = useCreateFolder();

  function close(): void {
    setIsOpen(false);
    createFolder.reset();
  }

  return (
    <>
      <Button
        onPress={() => {
          setIsOpen(true);
        }}
      >
        <span className={styles.content}>
          <FolderPlus className={styles.icon} />
          {messages.newFolder}
        </span>
      </Button>
      {isOpen && (
        <NameDialog
          confirmLabel={messages.create}
          error={createFolder.error}
          isPending={createFolder.isPending}
          onClose={close}
          onSubmit={(name) => {
            createFolder.mutate({ name, parentId }, { onSuccess: close });
          }}
          title={messages.newFolder}
        />
      )}
    </>
  );
}
