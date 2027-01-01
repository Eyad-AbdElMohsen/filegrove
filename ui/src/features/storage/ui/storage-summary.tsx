import type { ReactElement } from 'react';
import { Label, Meter, useLocale } from 'react-aria-components';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { ErrorState } from '../../../shared/ui/error-state.js';
import { formatFileSize } from '../../../shared/utils/format-file-size.js';
import { OpenUploads } from '../../uploads/index.js';
import { useStorageUsage } from '../hooks/use-storage-usage.js';
import styles from './storage-summary.module.css';

/** How full the storage is, and the uploads that keep space without a file. */
export function StorageSummary(): ReactElement {
  const { messages } = useFilegrove();
  const { locale } = useLocale();
  const { data: usage, error, refetch } = useStorageUsage();

  if (error) {
    return <ErrorState error={error} onRetry={() => void refetch()} />;
  }

  if (!usage) {
    return <p className={styles.summary}>{messages.loading}</p>;
  }

  const { limitBytes, reservedBytes, usedBytes } = usage;
  const takenBytes = usedBytes + reservedBytes;

  return (
    <div className={styles.summary}>
      <Meter
        className={styles.meter}
        maxValue={Math.max(limitBytes, takenBytes)}
        value={takenBytes}
        valueLabel={messages.usedOf(
          formatFileSize(usedBytes, locale),
          formatFileSize(limitBytes, locale),
        )}
      >
        {({ percentage, valueText }) => (
          <>
            <Label>{valueText}</Label>
            <div className={styles.track}>
              <div
                className={styles.fill}
                data-full={takenBytes >= limitBytes || undefined}
                style={{ inlineSize: `${String(percentage)}%` }}
              />
            </div>
          </>
        )}
      </Meter>
      {reservedBytes > 0 && (
        <p>{messages.heldForUploads(formatFileSize(reservedBytes, locale))}</p>
      )}
      <OpenUploads />
      <p className={styles.note}>{messages.storageNote}</p>
    </div>
  );
}
