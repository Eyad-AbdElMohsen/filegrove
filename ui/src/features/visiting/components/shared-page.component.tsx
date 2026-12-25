import type { ReactElement } from 'react';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import type { FilegroveSharedProps } from '../../../types/filegrove-shared-props.type.js';
import { useSharedTarget } from '../hooks/use-shared-target.hook.js';
import { SharedItemView } from './shared-item-view.component.js';
import styles from './shared-page.module.css';

export function SharedPage({
  apiUrl,
  onOpenFolder,
}: Pick<FilegroveSharedProps, 'apiUrl' | 'onOpenFolder'>): ReactElement {
  const { messages } = useFilegrove();
  const target = useSharedTarget();

  return (
    <section aria-label={messages.sharedLabel} className={styles.page}>
      {target ? (
        <SharedItemView
          apiUrl={apiUrl}
          // Another link starts a new visit.
          key={target.kind === 'node' ? target.nodeId : target.token}
          onOpenFolder={onOpenFolder}
          target={target}
        />
      ) : (
        <p className={styles.problem} role="alert">
          {messages.linkIncomplete}
        </p>
      )}
    </section>
  );
}
