import type { ReactElement, ReactNode } from 'react';
import { useNewUploadQueue } from '../hooks/use-new-upload-queue.js';
import { UploadQueueContext } from '../hooks/use-upload-queue.js';

type UploadQueueProviderProps = {
  children: ReactNode;
};

/** Uploads go on while the user opens other folders, so they live up here. */
export function UploadQueueProvider({
  children,
}: UploadQueueProviderProps): ReactElement {
  return (
    <UploadQueueContext value={useNewUploadQueue()}>
      {children}
    </UploadQueueContext>
  );
}
