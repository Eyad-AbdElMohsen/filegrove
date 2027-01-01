import type { ReactElement, Ref } from 'react';
import { useUploadQueue } from '../hooks/use-upload-queue.js';
import { readSelectedFiles } from '../utils/read-selected-files.js';
import { FileInput } from './file-input.js';

type UploadInputsProps = {
  filesRef: Ref<HTMLInputElement>;
  /** Null uploads to the top of the user's own drive. */
  folderId: string | null;
  folderRef: Ref<HTMLInputElement>;
};

/** Uploads the files, or the folder, that the user chooses. */
export function UploadInputs({
  filesRef,
  folderId,
  folderRef,
}: UploadInputsProps): ReactElement {
  const queue = useUploadQueue();

  function addFiles(files: File[]): void {
    void queue.addFiles(readSelectedFiles(files), folderId);
  }

  return (
    <>
      <FileInput isMultiple onSelect={addFiles} ref={filesRef} />
      <FileInput isFolder onSelect={addFiles} ref={folderRef} />
    </>
  );
}
