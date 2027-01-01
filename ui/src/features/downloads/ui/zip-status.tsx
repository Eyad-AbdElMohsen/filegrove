import { FileArchive } from 'lucide-react';
import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { useZipCount } from '../hooks/use-zip-count.js';
import styles from './zip-status.module.css';

/** Says that core is still working, because a large zip can take minutes. */
export function ZipStatus(): ReactElement {
  const { messages } = useFilegrove();
  const count = useZipCount();

  return (
    // Always on the page, so screen readers notice the text.
    <div role="status">
      {count > 0 && (
        <p className={styles.text}>
          <FileArchive className={styles.icon} />
          {messages.preparingZips(count)}
        </p>
      )}
    </div>
  );
}
