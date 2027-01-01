import { File, Folder, Upload } from 'lucide-react';
import { useRef } from 'react';
import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { ActionMenu } from '../../../shared/ui/action-menu.js';
import { Button } from '../../../shared/ui/button.js';
import { useUploadQueue } from '../hooks/use-upload-queue.js';
import { readSelectedFiles } from '../utils/read-selected-files.js';
import { FileInput } from './file-input.js';

type UploadButtonProps = {
  /** Null uploads to the top of the user's own drive. */
  folderId: string | null;
};

export function UploadButton({ folderId }: UploadButtonProps): ReactElement {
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
