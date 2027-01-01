import type { DropItem } from 'react-aria-components';
import { readDroppedFiles } from '../utils/read-dropped-files.js';
import { useUploadQueue } from './use-upload-queue.js';

/** Returns a function that uploads what was dropped, with its folders. */
export function useAddDroppedFiles(): (
  items: DropItem[],
  folderId: string | null,
) => Promise<void> {
  const queue = useUploadQueue();

  return async (items, folderId) => {
    await queue.addFiles(await readDroppedFiles(items), folderId);
  };
}
