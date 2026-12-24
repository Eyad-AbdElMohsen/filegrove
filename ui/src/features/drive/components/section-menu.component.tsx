import { Menu } from 'lucide-react';
import { useState } from 'react';
import type { ReactElement } from 'react';
import { Dialog, DialogTrigger, Popover } from 'react-aria-components';
import { IconButton } from '../../../common/components/icon-button.component.js';
import { useElementWidth } from '../../../common/hooks/use-element-width.hook.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import type { Section } from '../../../types/filegrove-location.type.js';
import styles from './section-menu.module.css';
import { SectionNav } from './section-nav.component.js';

/** The sections behind a button, for a drive without room for a sidebar. */
export function SectionMenu({
  currentSection,
  onOpenSection,
}: {
  currentSection: Section | null;
  onOpenSection: (section: Section) => void;
}): ReactElement {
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
