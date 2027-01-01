import { useState } from 'react';
import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { useUploadItems } from '../hooks/use-upload-items.js';
import { useUploadQueue } from '../hooks/use-upload-queue.js';
import { summarizeUploads } from '../utils/summarize-uploads.js';
import { CancelUploadsDialog } from './cancel-uploads-dialog.js';
import { UploadPanelHeader } from './upload-panel-header.js';
import styles from './upload-panel.module.css';
import { UploadProgressBar } from './upload-progress-bar.js';
import { UploadRows } from './upload-rows.js';

/** The uploads, below the items. Shows nothing when there are none. */
export function UploadPanel(): ReactElement | null {
  const { messages } = useFilegrove();
  const queue = useUploadQueue();
  const items = useUploadItems();
  const [isOpen, setIsOpen] = useState(true);
  const [isCanceling, setIsCanceling] = useState(false);
  const summary = summarizeUploads(items);
  const hasUnfinished = summary.unfinishedCount > 0;

  // The question is about these uploads, and not about later ones.
  if (isCanceling && !hasUnfinished) {
    setIsCanceling(false);
  }

  if (items.length === 0) {
    return null;
  }

  return (
    <section aria-label={messages.uploadsLabel} className={styles.panel}>
      <UploadPanelHeader
        isOpen={isOpen}
        onCancel={() => {
          setIsCanceling(true);
        }}
        onToggle={() => {
          setIsOpen(!isOpen);
        }}
        summary={summary}
      />
      {hasUnfinished && (
        <UploadProgressBar
          label={messages.uploadsLabel}
          percent={summary.percent}
        />
      )}
      {isOpen && <UploadRows items={items} />}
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
