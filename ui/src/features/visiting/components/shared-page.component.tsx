import type { ReactElement } from 'react';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import type { FilegroveSharedProps } from '../../../types/filegrove-shared-props.type.js';
import { useSharedLink } from '../hooks/use-shared-link.hook.js';
import { SharedItemView } from './shared-item-view.component.js';
import styles from './shared-page.module.css';

export function SharedPage({
  apiUrl,
  onOpenFolder,
}: Pick<FilegroveSharedProps, 'apiUrl' | 'onOpenFolder'>): ReactElement {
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
