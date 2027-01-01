import { Keyboard } from 'lucide-react';
import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import type { Section } from '../../../shared/types.js';
import { IconButton } from '../../../shared/ui/icon-button.js';
import { ThemeButton } from '../../../shared/ui/theme-button.js';
import { SearchBox } from '../../search/index.js';
import { SectionMenu } from '../../sections/index.js';
import type { DriveNavigation } from '../hooks/use-drive-navigation.js';
import { getCurrentSection } from '../utils/get-current-section.js';
import styles from './drive.module.css';

type DriveToolbarProps = {
  navigation: DriveNavigation;
  onOpenSection: (section: Section) => void;
  onShowShortcuts: () => void;
};

/** What stays above every place: the search, and the buttons of the drive. */
export function DriveToolbar({
  navigation: { location, navigateFromOutside },
  onOpenSection,
  onShowShortcuts,
}: DriveToolbarProps): ReactElement {
  const { messages } = useFilegrove();

  return (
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
      <div className={styles.end}>
        <div className={styles.help}>
          <IconButton
            icon={Keyboard}
            label={messages.showShortcuts}
            onPress={onShowShortcuts}
          />
        </div>
        <ThemeButton />
      </div>
    </div>
  );
}
