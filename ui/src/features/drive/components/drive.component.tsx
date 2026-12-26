import { useState } from 'react';
import type { DragEvent, ReactElement } from 'react';
import { VisuallyHidden } from 'react-aria';
import { ErrorState } from '../../../common/components/error-state.component.js';
import { Grove } from '../../../common/components/grove.component.js';
import { LoadingState } from '../../../common/components/loading-state.component.js';
import { Notice } from '../../../common/components/notice.component.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import type {
  FilegroveLocation,
  Section,
} from '../../../types/filegrove-location.type.js';
import type { FilegroveProps } from '../../../types/filegrove-props.type.js';
import { ZipStatus } from '../../downloads/components/zip-status.component.js';
import { useDownload } from '../../downloads/hooks/use-download.hook.js';
import { UploadPanel } from '../../uploads/components/upload-panel.component.js';
import { useAccessLost } from '../hooks/use-access-lost.hook.js';
import { useDriveChanges } from '../hooks/use-drive-changes.hook.js';
import { useLocation } from '../hooks/use-location.hook.js';
import { useSession } from '../hooks/use-session.hook.js';
import { getPlace } from '../utilities/get-place.utility.js';
import styles from './drive.module.css';
import { LocationView } from './location-view.component.js';
import { SearchBox } from './search-box.component.js';
import { SearchStatus } from './search-status.component.js';
import { SectionMenu } from './section-menu.component.js';
import { SectionNav } from './section-nav.component.js';

export function Drive({
  location: appLocation,
  onChange,
  onLocationChange,
}: Pick<
  FilegroveProps,
  'location' | 'onChange' | 'onLocationChange'
>): ReactElement {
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
