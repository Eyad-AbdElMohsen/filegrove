import { useState } from 'react';
import type { ReactElement } from 'react';
import { isAccessLost } from '../../../api/utilities/is-access-lost.utility.js';
import { ErrorState } from '../../../common/components/error-state.component.js';
import { LoadingState } from '../../../common/components/loading-state.component.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import { useCurrentUser } from '../hooks/use-current-user.hook.js';
import styles from './drive.module.css';
import { FolderView } from './folder-view.component.js';

export function Drive(): ReactElement {
  const { messages } = useFilegrove();
  const { data: user, error, refetch } = useCurrentUser();
  const [folderId, setFolderId] = useState<string | null>(null);
  const [hasNavigated, setHasNavigated] = useState(false);

  function openFolder(newFolderId: string | null): void {
    setFolderId(newFolderId);
    setHasNavigated(true);
  }

  return (
    <section aria-label={messages.driveLabel} className={styles.drive}>
      {user && !isAccessLost(error) ? (
        <FolderView
          // A new folder starts without a selection.
          key={folderId}
          folderId={folderId}
          isFocusedOnMount={hasNavigated}
          onOpenFolder={openFolder}
          userId={user.id}
        />
      ) : error ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : (
        <LoadingState />
      )}
    </section>
  );
}
