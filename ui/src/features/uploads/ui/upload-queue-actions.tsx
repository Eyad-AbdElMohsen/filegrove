import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { useFocusKeeper } from '../../../shared/hooks/use-focus-keeper.js';
import { Button } from '../../../shared/ui/button.js';
import { useUploadQueue } from '../hooks/use-upload-queue.js';
import styles from './upload-queue-actions.module.css';

type UploadQueueActionsProps = {
  isPaused: boolean;
  onCancel: () => void;
};

/** The buttons for all uploads. They go away when the last one ends. */
export function UploadQueueActions({
  isPaused,
  onCancel,
}: UploadQueueActionsProps): ReactElement {
  const { messages } = useFilegrove();
  const queue = useUploadQueue();
  const ref = useFocusKeeper<HTMLDivElement>();

  return (
    <div className={styles.actions} ref={ref}>
      <Button
        variant="quiet"
        onPress={() => {
          if (isPaused) {
            queue.resumeAll();
          } else {
            queue.pauseAll();
          }
        }}
      >
        {isPaused ? messages.resumeAll : messages.pauseAll}
      </Button>
      <Button variant="quiet" onPress={onCancel}>
        {messages.cancelAll}
      </Button>
    </div>
  );
}
