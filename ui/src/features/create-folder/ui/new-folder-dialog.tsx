import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { NameDialog } from '../../../shared/ui/name-dialog.js';
import { useCreateFolder } from '../hooks/use-create-folder.js';

type NewFolderDialogProps = {
  onClose: () => void;
  /** Null creates the folder at the top of the user's own drive. */
  parentId: string | null;
};

export function NewFolderDialog({
  onClose,
  parentId,
}: NewFolderDialogProps): ReactElement {
  const { messages } = useFilegrove();
  const createFolder = useCreateFolder();

  return (
    <NameDialog
      confirmLabel={messages.create}
      error={createFolder.error}
      isPending={createFolder.isPending}
      onClose={onClose}
      onSubmit={(name) => {
        createFolder.mutate({ name, parentId }, { onSuccess: onClose });
      }}
      title={messages.newFolder}
    />
  );
}
