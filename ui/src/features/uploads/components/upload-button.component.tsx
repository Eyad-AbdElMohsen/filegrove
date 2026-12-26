import { File, Folder, Upload } from 'lucide-react';
import { useRef } from 'react';
import type { ReactElement } from 'react';
import { ActionMenu } from '../../../common/components/action-menu.component.js';
import { Button } from '../../../common/components/button.component.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import { useUploadQueue } from '../hooks/use-upload-queue.hook.js';
import { readSelectedFiles } from '../utilities/read-selected-files.utility.js';
import { FileInput } from './file-input.component.js';

export function UploadButton({
  folderId,
}: {
  /** Null uploads to the top of the user's own drive. */
  folderId: string | null;
}): ReactElement {
  const { messages } = useFilegrove();
  const queue = useUploadQueue();
  const filesRef = useRef<HTMLInputElement>(null);
  const folderRef = useRef<HTMLInputElement>(null);

  function addFiles(files: File[]): void {
    void queue.addFiles(readSelectedFiles(files), folderId);
  }

  return (
    <>
      <ActionMenu
        actions={[
          {
            icon: File,
            label: messages.uploadFiles,
            onAction: () => filesRef.current?.click(),
          },
          {
            icon: Folder,
            label: messages.uploadFolder,
            onAction: () => folderRef.current?.click(),
          },
        ]}
      >
        <Button icon={Upload} variant="primary">
          {messages.upload}
        </Button>
      </ActionMenu>
      {/* Outside the menu, which is gone before the user has chosen. */}
      <FileInput isMultiple onSelect={addFiles} ref={filesRef} />
      <FileInput isFolder onSelect={addFiles} ref={folderRef} />
    </>
  );
}
