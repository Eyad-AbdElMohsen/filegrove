import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import type { Section } from '../../../shared/types.js';
import { Offers } from '../../ownership/index.js';
import { StorageSummary } from '../../storage/index.js';
import { TrashActions } from '../../trash/index.js';
import styles from './section-details.module.css';

type SectionDetailsProps = {
  section: Section;
};

/** What a section tells above its items. Most have nothing to tell. */
export function SectionDetails({
  section,
}: SectionDetailsProps): ReactElement | null {
  const { messages } = useFilegrove();

  switch (section) {
    case 'myFiles':
      return <Offers direction="sent" />;

    case 'sharedWithMe':
      return <Offers direction="received" />;

    case 'trash':
      return (
        <>
          <p className={styles.note}>{messages.trashNote}</p>
          <TrashActions />
        </>
      );

    case 'storage':
      return <StorageSummary />;

    default:
      return null;
  }
}
