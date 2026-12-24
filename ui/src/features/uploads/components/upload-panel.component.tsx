import { ChevronDown, ChevronUp, X } from 'lucide-react';
import { useState } from 'react';
import type { ReactElement } from 'react';
import { GridList, ListLayout, Virtualizer } from 'react-aria-components';
import { Button } from '../../../common/components/button.component.js';
import { IconButton } from '../../../common/components/icon-button.component.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import type { Messages } from '../../../i18n/types/messages.type.js';
import { useUploadItems } from '../hooks/use-upload-items.hook.js';
import { useUploadQueue } from '../hooks/use-upload-queue.hook.js';
import type { UploadSummary } from '../types/upload-item.type.js';
import { summarizeUploads } from '../utilities/summarize-uploads.utility.js';
import { CancelUploadsDialog } from './cancel-uploads-dialog.component.js';
import { UploadProgressBar } from './upload-progress-bar.component.js';
import { UploadRow } from './upload-row.component.js';
import styles from './upload-panel.module.css';

const LAYOUT = { rowHeight: 56 };

/** The uploads, below the items. Shows nothing when there are none. */
export function UploadPanel(): ReactElement | null {
  const { focusDrive, messages } = useFilegrove();
  const queue = useUploadQueue();
  const items = useUploadItems();
  const [isOpen, setIsOpen] = useState(true);
  const [isCanceling, setIsCanceling] = useState(false);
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
          <>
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
            <Button
              variant="quiet"
              onPress={() => {
                setIsCanceling(true);
              }}
            >
              {messages.cancelAll}
            </Button>
          </>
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
        <Virtualizer layout={ListLayout} layoutOptions={LAYOUT}>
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
