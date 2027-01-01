import { ChevronDown, ChevronUp, X } from 'lucide-react';
import { useState } from 'react';
import type { ReactElement } from 'react';
import { GridList, ListLayout, Virtualizer } from 'react-aria-components';
import type { Messages } from '../../../messages/types.js';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { IconButton } from '../../../shared/ui/icon-button.js';
import { remToPixels } from '../../../shared/utils/rem-to-pixels.js';
import { useUploadItems } from '../hooks/use-upload-items.js';
import { useUploadQueue } from '../hooks/use-upload-queue.js';
import type { UploadSummary } from '../types.js';
import { summarizeUploads } from '../utils/summarize-uploads.js';
import { CancelUploadsDialog } from './cancel-uploads-dialog.js';
import styles from './upload-panel.module.css';
import { UploadProgressBar } from './upload-progress-bar.js';
import { UploadQueueActions } from './upload-queue-actions.js';
import { UploadRow } from './upload-row.js';

/** In rem. */
const ROW_HEIGHT = 3.5;

/** The uploads, below the items. Shows nothing when there are none. */
export function UploadPanel(): ReactElement | null {
  const { focusDrive, messages } = useFilegrove();
  const queue = useUploadQueue();
  const items = useUploadItems();
  const [isOpen, setIsOpen] = useState(true);
  const [isCanceling, setIsCanceling] = useState(false);
  const [layout] = useState(() => ({ rowHeight: remToPixels(ROW_HEIGHT) }));
  const summary = summarizeUploads(items);
  const hasUnfinished = summary.unfinishedCount > 0;
  const isPaused = summary.pausedCount === summary.unfinishedCount;

  // The question is about these uploads, and not about later ones.
  if (isCanceling && !hasUnfinished) {
    setIsCanceling(false);
  }

  if (items.length === 0) {
    return null;
  }

  function close(): void {
    focusDrive();
    queue.removeAll();
  }

  return (
    <section aria-label={messages.uploadsLabel} className={styles.panel}>
      <div className={styles.header}>
        <p className={styles.title} role="status">
          {describeSummary(summary, messages)}
        </p>
        {hasUnfinished && (
          <UploadQueueActions
            isPaused={isPaused}
            onCancel={() => {
              setIsCanceling(true);
            }}
          />
        )}
        <IconButton
          aria-expanded={isOpen}
          icon={isOpen ? ChevronDown : ChevronUp}
          label={isOpen ? messages.hideUploads : messages.showUploads}
          onPress={() => {
            setIsOpen(!isOpen);
          }}
        />
        {!hasUnfinished && (
          <IconButton icon={X} label={messages.closeUploads} onPress={close} />
        )}
      </div>
      {hasUnfinished && (
        <UploadProgressBar
          label={messages.uploadsLabel}
          percent={summary.percent}
        />
      )}
      {isOpen && (
        <Virtualizer layout={ListLayout} layoutOptions={layout}>
          <GridList
            aria-label={messages.uploadsLabel}
            className={styles.list}
            items={items}
          >
            {(item) => <UploadRow item={item} />}
          </GridList>
        </Virtualizer>
      )}
      {isCanceling && (
        <CancelUploadsDialog
          onClose={() => {
            setIsCanceling(false);
          }}
          onConfirm={() => {
            setIsCanceling(false);
            queue.cancelUnfinished();
          }}
        />
      )}
    </section>
  );
}

function describeSummary(
  { doneCount, failedCount, pausedCount, unfinishedCount }: UploadSummary,
  messages: Messages,
): string {
  if (unfinishedCount > 0) {
    return pausedCount === unfinishedCount
      ? messages.uploadsPaused(pausedCount)
      : messages.uploadsRunning(unfinishedCount);
  }

  return failedCount > 0
    ? messages.uploadsFailed(failedCount)
    : messages.uploadsDone(doneCount);
}
