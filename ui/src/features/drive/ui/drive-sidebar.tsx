import type { ReactElement } from 'react';
import type { FilegroveLocation, Section } from '../../../shared/types.js';
import { FolderTree } from '../../folder-tree/index.js';
import { SectionNav } from '../../sections/index.js';
import { StorageCard } from '../../storage/index.js';
import { usePlaceDrag } from '../hooks/use-place-drag.js';
import { getCurrentSection } from '../utils/get-current-section.js';
import styles from './drive.module.css';

type DriveSidebarProps = {
  location: FilegroveLocation;
  /** Gets the changes of items that are dropped here. */
  onChange: (change: Promise<unknown>) => void;
  onOpenFolder: (folderId: string) => void;
  onOpenSection: (section: Section) => void;
};

/** The sections, beside a wide drive. A narrow one has them in its toolbar. */
export function DriveSidebar({
  location,
  onChange,
  onOpenFolder,
  onOpenSection,
}: DriveSidebarProps): ReactElement {
  const currentSection = getCurrentSection(location);
  const drag = usePlaceDrag({ canAddItems: false, location, onChange });

  return (
    <div className={styles.sidebar}>
      <SectionNav
        aroundMyFiles={(button) => (
          <FolderTree
            drag={drag}
            onOpenFolder={onOpenFolder}
            openFolderId={location.search ? undefined : location.folderId}
          >
            {button}
          </FolderTree>
        )}
        currentSection={currentSection}
        onOpenSection={onOpenSection}
      />
      {/* The page of the storage says it all, and more. */}
      {currentSection !== 'storage' && (
        <div className={styles.usage}>
          <StorageCard />
        </div>
      )}
    </div>
  );
}
