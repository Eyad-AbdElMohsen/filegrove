import type { ReactElement } from 'react';
import { useFilegrove } from '../hooks/use-filegrove.hook.js';
import styles from './state.module.css';

export function LoadingState(): ReactElement {
  const { messages } = useFilegrove();

  return (
    <div className={styles.state} role="status">
      <p>{messages.loading}</p>
    </div>
  );
}
