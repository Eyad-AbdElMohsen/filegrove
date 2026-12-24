import type { ReactElement } from 'react';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import type { Section } from '../../../types/filegrove-location.type.js';
import { Offers } from '../../ownership/components/offers.component.js';
import { StorageSummary } from '../../storage/components/storage-summary.component.js';
import styles from './section-details.module.css';

/** What a section tells above its items. Most have nothing to tell. */
export function SectionDetails({
  section,
}: {
  section: Section;
}): ReactElement | null {
  const { messages } = useFilegrove();

  switch (section) {
    case 'myFiles':
      return <Offers direction="sent" />;

    case 'sharedWithMe':
      return <Offers direction="received" />;

    case 'trash':
      return <p className={styles.note}>{messages.trashNote}</p>;

    case 'storage':
      return <StorageSummary />;

    default:
      return null;
  }
}
