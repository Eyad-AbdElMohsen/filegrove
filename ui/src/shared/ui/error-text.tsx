import type { ReactElement } from 'react';
import { useFilegrove } from '../hooks/use-filegrove.js';
import { describeError } from '../utils/describe-error.js';
import styles from './error-text.module.css';

type ErrorTextProps = {
  error: Error | null;
};

/** Explains a failure beside what is still there. Shows nothing without one. */
export function ErrorText({ error }: ErrorTextProps): ReactElement | null {
  const { messages } = useFilegrove();

  return error ? (
    <p className={styles.error} role="alert">
      {describeError(error, messages)}
    </p>
  ) : null;
}
