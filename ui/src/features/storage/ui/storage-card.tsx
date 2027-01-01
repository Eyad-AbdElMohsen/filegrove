import type { ReactElement } from 'react';
import { Meter, useLocale } from 'react-aria-components';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { formatFileSize } from '../../../shared/utils/format-file-size.js';
import { useStorageUsage } from '../hooks/use-storage-usage.js';
import styles from './storage-card.module.css';

/** The plot of the brand: one block for each twelfth of the storage. */
const BLOCKS = Array.from({ length: 12 }, (_, index) => index);

/** How full the storage is, at a glance. The page of the storage has the rest. */
export function StorageCard(): ReactElement | null {
  const { messages } = useFilegrove();
  const { locale } = useLocale();
  const { data: usage } = useStorageUsage();

  if (!usage) {
    return null;
  }

  const { limitBytes, reservedBytes, usedBytes } = usage;
  const takenBytes = usedBytes + reservedBytes;

  return (
    <Meter
      aria-label={messages.storage}
      className={styles.card}
      maxValue={Math.max(limitBytes, takenBytes)}
      value={takenBytes}
      valueLabel={messages.usedOf(
        formatFileSize(usedBytes, locale),
        formatFileSize(limitBytes, locale),
      )}
    >
      {({ percentage, valueText }) => (
        <>
          <span className={styles.plot} data-full={percentage >= 100}>
            {BLOCKS.map((block) => (
              <span
                className={styles.block}
                // Any use at all fills the first block.
                data-filled={block < (percentage / 100) * BLOCKS.length}
                key={block}
              />
            ))}
          </span>
          <span>{valueText}</span>
        </>
      )}
    </Meter>
  );
}
