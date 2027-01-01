import type { ReactElement } from 'react';
import type { Section } from '../../../shared/types.js';
import type { DownloadNodes } from '../../downloads/index.js';
import type { DriveNavigation } from '../hooks/use-drive-navigation.js';
import type { FollowedChanges } from '../hooks/use-followed-changes.js';
import { DriveMain } from './drive-main.js';
import { DriveSidebar } from './drive-sidebar.js';

type DriveContentProps = {
  changes: FollowedChanges;
  navigation: DriveNavigation;
  onDownload: DownloadNodes;
  onShowShortcuts: () => void;
  userId: string;
};

/** The sections and folders, beside the open place. */
export function DriveContent(props: DriveContentProps): ReactElement {
  const { changes, navigation } = props;

  function openSection(section: Section): void {
    navigation.navigateFromOutside({ section });
  }

  return (
    <>
      <DriveSidebar
        location={navigation.location}
        onChange={changes.followChange}
        onOpenFolder={(folderId) => {
          navigation.navigateFromOutside({ section: 'myFiles', folderId });
        }}
        onOpenSection={openSection}
      />
      <DriveMain {...props} onOpenSection={openSection} />
    </>
  );
}
