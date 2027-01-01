import { FolderPlus } from 'lucide-react';
import { useState } from 'react';
import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { Button } from '../../../shared/ui/button.js';
import { NewFolderDialog } from './new-folder-dialog.js';

type NewFolderButtonProps = {
  /** Null creates the folder at the top of the user's own drive. */
  parentId: string | null;
};

export function NewFolderButton({
  parentId,
}: NewFolderButtonProps): ReactElement {
  const { messages } = useFilegrove();
  const [isOpen, setIsOpen] = useState(false);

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
        <NewFolderDialog
          onClose={() => {
            setIsOpen(false);
          }}
          parentId={parentId}
        />
      )}
    </>
  );
}
