import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import type { FilegroveSharedProps } from '../../../shared/types.js';
import { useSharedLink } from '../hooks/use-shared-link.js';
import { SharedItemView } from './shared-item-view.js';
import styles from './shared-page.module.css';

type SharedPageProps = Pick<FilegroveSharedProps, 'apiUrl' | 'onOpenFolder'>;

export function SharedPage({
  apiUrl,
  onOpenFolder,
}: SharedPageProps): ReactElement {
  const { messages } = useFilegrove();
  const link = useSharedLink();

  return (
    <section aria-label={messages.sharedLabel} className={styles.page}>
      {link ? (
        <SharedItemView
          apiUrl={apiUrl}
          // Another link starts a new visit.
          key={link.nodeId ?? link.token}
          link={link}
          onOpenFolder={onOpenFolder}
        />
      ) : (
        <p className={styles.problem} role="alert">
          {messages.linkIncomplete}
        </p>
      )}
    </section>
  );
}
