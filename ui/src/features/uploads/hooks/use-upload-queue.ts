import { createContext, use } from 'react';
import type { UploadQueue } from '../services/upload-queue.js';

export const UploadQueueContext = createContext<UploadQueue | null>(null);

/** The one queue of the drive. */
export function useUploadQueue(): UploadQueue {
  const queue = use(UploadQueueContext);

  if (!queue) {
    throw new Error('Render this inside UploadQueueProvider');
  }

  return queue;
}
