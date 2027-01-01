import type { ReactElement } from 'react';
import { VisuallyHidden } from 'react-aria';
import type { Section } from '../../../shared/types.js';
import { Notice } from '../../../shared/ui/notice.js';
import { ZipStatus } from '../../downloads/index.js';
import type { DownloadNodes } from '../../downloads/index.js';
import { SearchBox, SearchStatus } from '../../search/index.js';
import { SectionMenu } from '../../sections/index.js';
import { UploadPanel } from '../../uploads/index.js';
import type { DriveNavigation } from '../hooks/use-drive-navigation.js';
import type { FollowedChanges } from '../hooks/use-followed-changes.js';
import { getCurrentSection } from '../utils/get-current-section.js';
import styles from './drive.module.css';
import { LocationView } from './location-view.js';

type DriveMainProps = {
  changes: FollowedChanges;
  navigation: DriveNavigation;
  onDownload: DownloadNodes;
  onOpenSection: (section: Section) => void;
  userId: string;
};

/** The open place, with the toolbar above it and the running work below. */
export function DriveMain({
  changes: { dismissError, error, followChange },
  navigation,
  onDownload,
  onOpenSection,
  userId,
}: DriveMainProps): ReactElement {
  const { location, navigateFromOutside } = navigation;

  return (
    <div className={styles.main}>
      <div className={styles.toolbar}>
        <SectionMenu
          currentSection={getCurrentSection(location)}
          onOpenSection={onOpenSection}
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
      />
      <ZipStatus />
      <UploadPanel />
    </div>
  );
}
