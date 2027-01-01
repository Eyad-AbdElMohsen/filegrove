import { Clock, Folder, HardDrive, Star, Trash2, Users } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { ReactElement, ReactNode } from 'react';
import { Button } from 'react-aria-components';
import { SECTIONS } from '../../../shared/constants.js';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import type { Section } from '../../../shared/types.js';
import { OfferMark } from '../../ownership/index.js';
import styles from './section-nav.module.css';

type SectionNavProps = {
  /** Null during a search, which looks everywhere. */
  currentSection: Section | null;
  onOpenSection: (section: Section) => void;
  /** Puts what opens under My files around its button. */
  aroundMyFiles?: (button: ReactNode) => ReactNode;
};

const ICONS: Record<Section, LucideIcon> = {
  myFiles: Folder,
  recent: Clock,
  sharedWithMe: Users,
  starred: Star,
  trash: Trash2,
  storage: HardDrive,
};

export function SectionNav({
  currentSection,
  onOpenSection,
  aroundMyFiles = (button) => button,
}: SectionNavProps): ReactElement {
  const { messages } = useFilegrove();

  return (
    <nav aria-label={messages.sectionsLabel}>
      <ul className={styles.sections}>
        {SECTIONS.map((section) => {
          const Icon = ICONS[section];

          const button = (
            <Button
              aria-current={section === currentSection ? 'page' : undefined}
              className={styles.section}
              onPress={() => {
                onOpenSection(section);
              }}
            >
              <Icon className={styles.icon} />
              {messages[section]}
              {section === 'sharedWithMe' && <OfferMark />}
            </Button>
          );

          return (
            <li key={section}>
              {section === 'myFiles' ? aroundMyFiles(button) : button}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
