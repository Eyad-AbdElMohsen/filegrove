import { Menu } from 'lucide-react';
import { useState } from 'react';
import type { ReactElement } from 'react';
import { Dialog, DialogTrigger, Popover } from 'react-aria-components';
import { useElementWidth } from '../../../shared/hooks/use-element-width.js';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import type { Section } from '../../../shared/types.js';
import { IconButton } from '../../../shared/ui/icon-button.js';
import styles from './section-menu.module.css';
import { SectionNav } from './section-nav.js';

type SectionMenuProps = {
  currentSection: Section | null;
  onOpenSection: (section: Section) => void;
};

/** The sections behind a button, for a drive without room for a sidebar. */
export function SectionMenu({
  currentSection,
  onOpenSection,
}: SectionMenuProps): ReactElement {
  const { messages } = useFilegrove();
  const { ref, width } = useElementWidth<HTMLDivElement>();
  const [isOpen, setIsOpen] = useState(false);

  // The styles hide the button when the drive grows, and the menu goes with it.
  if (isOpen && width === 0) {
    setIsOpen(false);
  }

  return (
    <div className={styles.menu} ref={ref}>
      <DialogTrigger isOpen={isOpen} onOpenChange={setIsOpen}>
        <IconButton icon={Menu} label={messages.openSections} />
        <Popover className={styles.popover} placement="bottom start">
          <Dialog aria-label={messages.sectionsLabel} className={styles.dialog}>
            <SectionNav
              currentSection={currentSection}
              onOpenSection={(section) => {
                setIsOpen(false);
                onOpenSection(section);
              }}
            />
          </Dialog>
        </Popover>
      </DialogTrigger>
    </div>
  );
}
