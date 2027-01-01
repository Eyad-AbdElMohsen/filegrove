import { useState } from 'react';
import type { DragEvent, ReactElement } from 'react';
import { VisuallyHidden } from 'react-aria';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { useSession } from '../../../shared/hooks/use-session.js';
import type {
  FilegroveLocation,
  FilegroveProps,
  Section,
} from '../../../shared/types.js';
import { ErrorState } from '../../../shared/ui/error-state.js';
import { Grove } from '../../../shared/ui/grove.js';
import { LoadingState } from '../../../shared/ui/loading-state.js';
import { Notice } from '../../../shared/ui/notice.js';
import { ZipStatus, useDownload } from '../../downloads/index.js';
import { SearchBox, SearchStatus } from '../../search/index.js';
import { SectionMenu, SectionNav } from '../../sections/index.js';
import { UploadPanel } from '../../uploads/index.js';
import { useAccessLost } from '../hooks/use-access-lost.js';
import { useDriveChanges } from '../hooks/use-drive-changes.js';
import { useLocation } from '../hooks/use-location.js';
import { getPlace } from '../utils/get-place.js';
import styles from './drive.module.css';
import { LocationView } from './location-view.js';

type DriveProps = Pick<
  FilegroveProps,
  'location' | 'onChange' | 'onLocationChange'
>;

export function Drive({
  location: appLocation,
  onChange,
  onLocationChange,
}: DriveProps): ReactElement {
  const { messages } = useFilegrove();
  const { data: session, error, refetch } = useSession();
  const hasLostAccess = useAccessLost(error);
  const download = useDownload();
  const { location, navigate } = useLocation(appLocation, onLocationChange);
  const [changeError, setChangeError] = useState<Error | null>(null);
  const [focusedPlace, setFocusedPlace] = useState<string | null>(null);

  useDriveChanges(onChange);
  const place = getPlace(location);
  const currentSection = location.search ? null : location.section;

  /** For the sidebar and the search box, which stay and keep the focus. */
  function navigateFromOutside(newLocation: FilegroveLocation): void {
    setFocusedPlace(null);
    navigate(newLocation);
  }

  /**
   * For rows and breadcrumbs, which go away together with the focus. The app may
   * decide against the new place, so only that place takes the focus.
   */
  function navigateFromInside(newLocation: FilegroveLocation): void {
    setFocusedPlace(getPlace(newLocation));
    navigate(newLocation);
  }

  /** The place can close before core answers, so failures are shown here. */
  function followChange(change: Promise<unknown>): void {
    setChangeError(null);
    change.catch(setChangeError);
  }

  function openSection(section: Section): void {
    navigateFromOutside({ section });
  }

  return (
    <section
      aria-label={messages.driveLabel}
      className={styles.drive}
      onDragOver={refuseDrop}
    >
      {session && !hasLostAccess ? (
        <>
          <div className={styles.sidebar}>
            <SectionNav
              currentSection={currentSection}
              onOpenSection={openSection}
            />
            <div className={styles.picture}>
              <Grove />
            </div>
          </div>
          <div className={styles.main}>
            <div className={styles.toolbar}>
              <SectionMenu
                currentSection={currentSection}
                onOpenSection={openSection}
              />
              <SearchBox
                onSearch={(search) => {
                  navigateFromOutside({ ...location, search });
                }}
                search={location.search}
              />
            </div>
            <VisuallyHidden role="status">
              {location.search && <SearchStatus location={location} />}
            </VisuallyHidden>
            {changeError && (
              <Notice
                error={changeError}
                onDismiss={() => {
                  setChangeError(null);
                }}
              />
            )}
            <LocationView
              // A new place starts without a selection.
              key={place}
              takesFocus={focusedPlace === place}
              location={location}
              onChange={followChange}
              onDownload={download}
              onFocusTaken={() => {
                setFocusedPlace(null);
              }}
              onNavigate={navigateFromInside}
              userId={session.userId}
            />
            <ZipStatus />
            <UploadPanel />
          </div>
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
