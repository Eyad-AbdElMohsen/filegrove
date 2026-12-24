import { useIsMutating } from '@tanstack/react-query';
import { FileArchive } from 'lucide-react';
import type { ReactElement } from 'react';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import { ZIP_KEY } from '../constants/download.constant.js';
import styles from './zip-status.module.css';

/** Says that core is still working, because a large zip can take minutes. */
export function ZipStatus(): ReactElement {
  const { messages } = useFilegrove();
  const count = useIsMutating({ mutationKey: ZIP_KEY });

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
