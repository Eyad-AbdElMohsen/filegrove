import { use } from 'react';
import { UploadQueueContext } from '../contexts/upload-queue.context.js';
import type { UploadQueueService } from '../services/upload-queue.service.js';

/** The one queue of the drive. */
export function useUploadQueue(): UploadQueueService {
  const queue = use(UploadQueueContext);

  if (!queue) {
    throw new Error('Render this inside UploadQueueProvider');
  }

  return queue;
}
