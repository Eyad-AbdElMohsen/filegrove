import { FilegroveError } from '@filegrove/sdk';
import type { ReactElement } from 'react';
import { useFilegrove } from '../hooks/use-filegrove.js';
import { describeError } from '../utils/describe-error.js';
import { Button } from './button.js';
import styles from './state.module.css';

type ErrorStateProps = {
  error: Error;
  onRetry: () => void;
};

/** Stands in for content that could not be loaded. */
export function ErrorState({ error, onRetry }: ErrorStateProps): ReactElement {
  const { focusDrive, messages } = useFilegrove();

  function retry(): void {
    focusDrive();
    onRetry();
  }

  return (
    <div className={styles.state}>
      <p role="alert">{describeError(error, messages)}</p>
      {error instanceof FilegroveError && error.code === 'ROUTE_NOT_FOUND' && (
        // Only the developer of the app can see this one.
        <p dir="ltr" lang="en">
          {error.message}
        </p>
      )}
      <Button onPress={retry}>{messages.retry}</Button>
    </div>
  );
}
