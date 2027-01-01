import type { DragEvent, ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { useSession } from '../../../shared/hooks/use-session.js';
import type { FilegroveProps, Section } from '../../../shared/types.js';
import { ErrorState } from '../../../shared/ui/error-state.js';
import { LoadingState } from '../../../shared/ui/loading-state.js';
import { useDownload } from '../../downloads/index.js';
import { useAccessLost } from '../hooks/use-access-lost.js';
import { useDriveChanges } from '../hooks/use-drive-changes.js';
import { useDriveNavigation } from '../hooks/use-drive-navigation.js';
import { useFollowedChanges } from '../hooks/use-followed-changes.js';
import { DriveMain } from './drive-main.js';
import { DriveSidebar } from './drive-sidebar.js';
import styles from './drive.module.css';

type DriveProps = Pick<
  FilegroveProps,
  'location' | 'onChange' | 'onLocationChange'
>;

/** The whole drive of a user: the sections beside the open place. */
export function Drive({
  location,
  onChange,
  onLocationChange,
}: DriveProps): ReactElement {
  const { messages } = useFilegrove();
  const { data: session, error, refetch } = useSession();
  const hasLostAccess = useAccessLost(error);
  const navigation = useDriveNavigation({ location, onLocationChange });
  const changes = useFollowedChanges();
  const download = useDownload();

  useDriveChanges(onChange);

  function openSection(section: Section): void {
    navigation.navigateFromOutside({ section });
  }

  return (
    <section
      aria-label={messages.driveLabel}
      className={styles.drive}
      onDragOver={refuseDrop}
    >
      {session && !hasLostAccess ? (
        <>
          <DriveSidebar
            location={navigation.location}
            onOpenSection={openSection}
          />
          <DriveMain
            changes={changes}
            navigation={navigation}
            onDownload={download}
            onOpenSection={openSection}
            userId={session.userId}
          />
        </>
      ) : (
        <div className={styles.main}>
          {error ? (
            <ErrorState error={error} onRetry={() => void refetch()} />
          ) : (
            <LoadingState />
          )}
        </div>
      )}
    </section>
  );
}

/**
 * The list takes files. Beside it, the browser would open a dropped file and
 * leave the page of the app.
 */
function refuseDrop(event: DragEvent): void {
  event.preventDefault();
  event.dataTransfer.dropEffect = 'none';
}
