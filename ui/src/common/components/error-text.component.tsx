import type { ReactElement } from 'react';
import { describeError } from '../../i18n/utilities/describe-error.utility.js';
import { useFilegrove } from '../hooks/use-filegrove.hook.js';
import styles from './error-text.module.css';

/** Explains a failure beside what is still there. Shows nothing without one. */
export function ErrorText({
  error,
}: {
  error: Error | null;
}): ReactElement | null {
  const { messages } = useFilegrove();

  return error ? (
    <p className={styles.error} role="alert">
      {describeError(error, messages)}
    </p>
  ) : null;
}
