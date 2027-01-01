import type { ReactElement } from 'react';
import { VisuallyHidden } from 'react-aria';
import { useKeptChoice } from '../../../shared/hooks/use-kept-choice.js';
import type { Section } from '../../../shared/types.js';
import { Notice } from '../../../shared/ui/notice.js';
import { ZipStatus } from '../../downloads/index.js';
import type { DownloadNodes } from '../../downloads/index.js';
import { SearchStatus } from '../../search/index.js';
import { UploadPanel } from '../../uploads/index.js';
import type { DriveNavigation } from '../hooks/use-drive-navigation.js';
import type { FollowedChanges } from '../hooks/use-followed-changes.js';
import { DriveToolbar } from './drive-toolbar.js';
import styles from './drive.module.css';
import { LocationView } from './location-view.js';

type DriveMainProps = {
  changes: FollowedChanges;
  navigation: DriveNavigation;
  onDownload: DownloadNodes;
  onOpenSection: (section: Section) => void;
  onShowShortcuts: () => void;
  userId: string;
};

/** The open place, with the toolbar above it and the running work below. */
export function DriveMain({
  changes: { dismissError, error, followChange },
  navigation,
  onDownload,
  onOpenSection,
  onShowShortcuts,
  userId,
}: DriveMainProps): ReactElement {
  const { location } = navigation;
  // Every place is shown the way the user picked last.
  const [viewMode, setViewMode] = useKeptChoice('view', (kept) =>
    kept === 'grid' ? 'grid' : 'list',
  );

  return (
    <div className={styles.main}>
      <DriveToolbar
        navigation={navigation}
        onOpenSection={onOpenSection}
        onShowShortcuts={onShowShortcuts}
      />
      <VisuallyHidden role="status">
        {location.search && <SearchStatus location={location} />}
      </VisuallyHidden>
      {error && <Notice error={error} onDismiss={dismissError} />}
      <LocationView
        // A new place starts without a selection.
        key={navigation.place}
        takesFocus={navigation.takesFocus}
        location={location}
        onChange={followChange}
        onDownload={onDownload}
        onFocusTaken={navigation.forgetFocus}
        onNavigate={navigation.navigateFromInside}
        userId={userId}
        viewMode={viewMode}
        onViewChange={setViewMode}
      />
      <ZipStatus />
      <UploadPanel />
    </div>
  );
}
