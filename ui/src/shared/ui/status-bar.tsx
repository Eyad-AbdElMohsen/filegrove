import type { ReactElement, ReactNode } from 'react';
import styles from './status-bar.module.css';

type StatusBarProps = {
  /** What the user can do about it. */
  children?: ReactNode;
  text: string;
};

/** Says below the items what has just happened. */
export function StatusBar({ children, text }: StatusBarProps): ReactElement {
  return (
    <div className={styles.bar}>
      <p className={styles.text} role="status">
        {text}
      </p>
      {children}
    </div>
  );
}
