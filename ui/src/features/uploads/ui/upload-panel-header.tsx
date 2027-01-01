import { ChevronDown, ChevronUp, X } from 'lucide-react';
import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { IconButton } from '../../../shared/ui/icon-button.js';
import { useUploadQueue } from '../hooks/use-upload-queue.js';
import type { UploadSummary } from '../types.js';
import { describeSummary } from '../utils/describe-summary.js';
import styles from './upload-panel.module.css';
import { UploadQueueActions } from './upload-queue-actions.js';

type UploadPanelHeaderProps = {
  isOpen: boolean;
  onCancel: () => void;
  onToggle: () => void;
  summary: UploadSummary;
};

/** What the uploads do together, and the buttons for all of them. */
export function UploadPanelHeader({
  isOpen,
  onCancel,
  onToggle,
  summary,
}: UploadPanelHeaderProps): ReactElement {
  const { focusDrive, messages } = useFilegrove();
  const queue = useUploadQueue();

  function close(): void {
    focusDrive();
    queue.removeAll();
  }

  return (
    <div className={styles.header}>
      <p className={styles.title} role="status">
        {describeSummary(summary, messages)}
      </p>
      {summary.unfinishedCount > 0 && (
        <UploadQueueActions
          isPaused={summary.pausedCount === summary.unfinishedCount}
          onCancel={onCancel}
        />
      )}
      <IconButton
        aria-expanded={isOpen}
        icon={isOpen ? ChevronDown : ChevronUp}
        label={isOpen ? messages.hideUploads : messages.showUploads}
        onPress={onToggle}
      />
      {summary.unfinishedCount === 0 && (
        <IconButton icon={X} label={messages.closeUploads} onPress={close} />
      )}
    </div>
  );
}
