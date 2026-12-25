import { FilegroveError } from '@filegrove/sdk';
import type { ReactElement } from 'react';
import { describeError } from '../../i18n/utilities/describe-error.utility.js';
import { useFilegrove } from '../hooks/use-filegrove.hook.js';
import { Button } from './button.component.js';
import styles from './state.module.css';

/** Stands in for content that could not be loaded. */
export function ErrorState({
  error,
  onRetry,
}: {
  error: Error;
  onRetry: () => void;
}): ReactElement {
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
