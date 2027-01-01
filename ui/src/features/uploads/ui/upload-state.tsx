import type { ReactElement } from 'react';
import { useLocale } from 'react-aria-components';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { describeError } from '../../../shared/utils/describe-error.js';
import { formatFileSize } from '../../../shared/utils/format-file-size.js';
import type { UploadItem } from '../types.js';
import styles from './upload-row.module.css';

type UploadStateProps = {
  item: UploadItem;
};

/** One line about how far an upload is, or why it failed. */
export function UploadState({
  item: { error, sentBytes, sizeBytes, status },
}: UploadStateProps): ReactElement {
  const { messages } = useFilegrove();
  const { locale } = useLocale();

  if (status === 'failed') {
    return (
      <span className={styles.error}>
        {describeError(error ?? new Error(), messages)}
      </span>
    );
  }

  const size = formatFileSize(sizeBytes, locale);

  return (
    <span className={styles.state}>
      {messages.uploadStatuses[status]}
      {' · '}
      {status === 'sending' || status === 'paused'
        ? messages.sentOf(formatFileSize(sentBytes, locale), size)
        : size}
    </span>
  );
}
