import type { ReactElement, ReactNode } from 'react';
import { UploadQueueContext } from '../contexts/upload-queue.context.js';
import { useNewUploadQueue } from '../hooks/use-new-upload-queue.hook.js';

/** Uploads go on while the user opens other folders, so they live up here. */
export function UploadQueueProvider({
  children,
}: {
  children: ReactNode;
}): ReactElement {
  return (
    <UploadQueueContext value={useNewUploadQueue()}>
      {children}
    </UploadQueueContext>
  );
}
