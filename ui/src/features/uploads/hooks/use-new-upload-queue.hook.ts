import { useEffect, useState, useSyncExternalStore } from 'react';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import { useConnection } from '../../../connection/hooks/use-connection.hook.js';
import { useRefreshNodes } from '../../drive/hooks/use-refresh-nodes.hook.js';
import { UploadQueueService } from '../services/upload-queue.service.js';
import { summarizeUploads } from '../utilities/summarize-uploads.utility.js';

/** Creates the queue of a drive, and connects it to the browser. */
export function useNewUploadQueue(): UploadQueueService {
  const connection = useConnection();
  const { reportFailure } = useFilegrove();
  const refreshNodes = useRefreshNodes();
  const [queue] = useState(
    () => new UploadQueueService(connection.drive, refreshNodes, reportFailure),
  );
  const hasUnfinished = useSyncExternalStore(
    queue.list.subscribe,
    () => hasUnfinishedUploads(queue),
    // A server has no uploads.
    () => false,
  );

  // Only the browser knows when the network is back.
  useEffect(() => {
    const resume = (): void => {
      queue.resumeDisconnected();
    };
    window.addEventListener('online', resume);

    return () => {
      window.removeEventListener('online', resume);
    };
  }, [queue]);

  // The browser asks before it closes a page with this listener.
  useEffect(() => {
    if (!hasUnfinished) {
      return;
    }

    const askFirst = (event: BeforeUnloadEvent): void => {
      event.preventDefault();
    };
    window.addEventListener('beforeunload', askFirst);

    return () => {
      window.removeEventListener('beforeunload', askFirst);
    };
  }, [hasUnfinished]);

  // The requests are not part of React, so they would go on without a drive.
  useEffect(() => {
    queue.open();

    return () => {
      connection.finishFirst(queue.close());
    };
  }, [connection, queue]);

  return queue;
}

function hasUnfinishedUploads({ list }: UploadQueueService): boolean {
  return summarizeUploads(list.getItems()).unfinishedCount > 0;
}
