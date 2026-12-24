import type { ReactElement } from 'react';
import { isAccessLost } from '../../../api/utilities/is-access-lost.utility.js';
import { ErrorState } from '../../../common/components/error-state.component.js';
import { LoadingState } from '../../../common/components/loading-state.component.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import { useCurrentUser } from '../hooks/use-current-user.hook.js';
import styles from './drive.module.css';

export function Drive(): ReactElement {
  const { messages } = useFilegrove();
  const { data: user, error, refetch } = useCurrentUser();

  return (
    <section aria-label={messages.driveLabel} className={styles.drive}>
      {user && !isAccessLost(error) ? (
        <p>{messages.signedInAs(user.name)}</p>
      ) : error ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : (
        <LoadingState />
      )}
    </section>
  );
}
