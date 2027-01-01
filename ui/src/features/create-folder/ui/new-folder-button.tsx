import { FolderPlus } from 'lucide-react';
import { useState } from 'react';
import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { Button } from '../../../shared/ui/button.js';
import { NameDialog } from '../../../shared/ui/name-dialog.js';
import { useCreateFolder } from '../hooks/use-create-folder.js';

type NewFolderButtonProps = {
  /** Null creates the folder at the top of the user's own drive. */
  parentId: string | null;
};

export function NewFolderButton({
  parentId,
}: NewFolderButtonProps): ReactElement {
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
        icon={FolderPlus}
        onPress={() => {
          setIsOpen(true);
        }}
      >
        {messages.newFolder}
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
