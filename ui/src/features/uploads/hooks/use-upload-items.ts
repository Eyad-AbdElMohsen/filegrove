import { useSyncExternalStore } from 'react';
import type { UploadItem } from '../types.js';
import { useUploadQueue } from './use-upload-queue.js';

/** Renders again with every bit of progress, so use it only for the panel. */
export function useUploadItems(): readonly UploadItem[] {
  const { list } = useUploadQueue();

  return useSyncExternalStore(list.subscribe, list.getItems, list.getItems);
}
