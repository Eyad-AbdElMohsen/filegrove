import { createContext } from 'react';
import type { UploadQueueService } from '../services/upload-queue.service.js';

export const UploadQueueContext = createContext<UploadQueueService | null>(
  null,
);
