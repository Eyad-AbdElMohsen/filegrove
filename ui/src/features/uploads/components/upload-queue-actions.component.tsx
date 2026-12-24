import type { ReactElement } from 'react';
import { Button } from '../../../common/components/button.component.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import { useFocusKeeper } from '../../../common/hooks/use-focus-keeper.hook.js';
import { useUploadQueue } from '../hooks/use-upload-queue.hook.js';
import styles from './upload-queue-actions.module.css';

/** The buttons for all uploads. They go away when the last one ends. */
export function UploadQueueActions({
  isPaused,
  onCancel,
}: {
  isPaused: boolean;
  onCancel: () => void;
}): ReactElement {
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
