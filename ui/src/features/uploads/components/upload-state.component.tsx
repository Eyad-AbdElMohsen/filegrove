import type { ReactElement } from 'react';
import { useLocale } from 'react-aria-components';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import { describeError } from '../../../i18n/utilities/describe-error.utility.js';
import { formatFileSize } from '../../../i18n/utilities/format-file-size.utility.js';
import type { UploadItem } from '../types/upload-item.type.js';
import styles from './upload-row.module.css';

/** One line about how far an upload is, or why it failed. */
export function UploadState({
  item: { error, sentBytes, sizeBytes, status },
}: {
  item: UploadItem;
}): ReactElement {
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
