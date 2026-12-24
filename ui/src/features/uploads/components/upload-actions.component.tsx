import { Pause, Play, RotateCw, X } from 'lucide-react';
import type { ReactElement } from 'react';
import { IconButton } from '../../../common/components/icon-button.component.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import { useFocusKeeper } from '../../../common/hooks/use-focus-keeper.hook.js';
import { useUploadQueue } from '../hooks/use-upload-queue.hook.js';
import type { UploadItem } from '../types/upload-item.type.js';
import { canRetryUpload } from '../utilities/can-retry-upload.utility.js';
import styles from './upload-row.module.css';

/** The buttons of one upload. Render it only while the upload can stop. */
export function UploadActions({
  item: { error, fileName, id, status },
}: {
  item: UploadItem;
}): ReactElement {
  const { messages } = useFilegrove();
  const queue = useUploadQueue();
  const isStopped = status === 'paused' || status === 'failed';
  const ref = useFocusKeeper<HTMLDivElement>();

  function getLabel(): string {
    if (!isStopped) {
      return messages.pauseUpload(fileName);
    }

    return status === 'paused'
      ? messages.resumeUpload(fileName)
      : messages.retryUpload(fileName);
  }

  function getStoppedIcon(): typeof Play {
    return status === 'paused' ? Play : RotateCw;
  }

  return (
    <div className={styles.actions} ref={ref}>
      {/* One button for all, so it keeps the focus when it changes. */}
      {canRetryUpload(error) && (
        <IconButton
          icon={isStopped ? getStoppedIcon() : Pause}
          label={getLabel()}
          onPress={() => {
            if (isStopped) {
              queue.resume(id);
            } else {
              queue.pause(id);
            }
          }}
        />
      )}
      <IconButton
        icon={X}
        label={messages.cancelUpload(fileName)}
        onPress={() => {
          queue.remove(id);
        }}
      />
    </div>
  );
}
