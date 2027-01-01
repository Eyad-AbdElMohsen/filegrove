import type { ReactElement } from 'react';
import styles from './empty-state.module.css';
import { Grove } from './grove.js';

type EmptyStateProps = { text: string };

/** Stands in for a list without items. */
export function EmptyState({ text }: EmptyStateProps): ReactElement {
  return (
    <div className={styles.empty}>
      <div className={styles.picture}>
        <Grove />
      </div>
      <p>{text}</p>
    </div>
  );
}
