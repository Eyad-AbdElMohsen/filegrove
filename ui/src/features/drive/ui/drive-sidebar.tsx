import type { ReactElement } from 'react';
import type { FilegroveLocation, Section } from '../../../shared/types.js';
import { Grove } from '../../../shared/ui/grove.js';
import { SectionNav } from '../../sections/index.js';
import { getCurrentSection } from '../utils/get-current-section.js';
import styles from './drive.module.css';

type DriveSidebarProps = {
  location: FilegroveLocation;
  onOpenSection: (section: Section) => void;
};

/** The sections, beside a wide drive. A narrow one has them in its toolbar. */
export function DriveSidebar({
  location,
  onOpenSection,
}: DriveSidebarProps): ReactElement {
  return (
    <div className={styles.sidebar}>
      <SectionNav
        currentSection={getCurrentSection(location)}
        onOpenSection={onOpenSection}
      />
      <div className={styles.picture}>
        <Grove />
      </div>
    </div>
  );
}
