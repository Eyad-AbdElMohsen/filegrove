import { Plus } from 'lucide-react';
import { useId, useState } from 'react';
import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { Button } from '../../../shared/ui/button.js';
import { ErrorText } from '../../../shared/ui/error-text.js';
import { ShowMoreButton } from '../../../shared/ui/show-more-button.js';
import { useShareLinks } from '../hooks/use-share-links.js';
import styles from '../../../shared/ui/link-section.module.css';
import { ShareLinkForm } from './share-link-form.js';
import { ShareLinkRow } from './share-link-row.js';

type ShareLinksProps = { nodeId: string };

/** Links that only show an item, with a password or an end of their own. */
export function ShareLinks({ nodeId }: ShareLinksProps): ReactElement {
  const { messages } = useFilegrove();
  const headingId = useId();
  const list = useShareLinks(nodeId);
  const [isCreating, setIsCreating] = useState(false);

  return (
    <section aria-labelledby={headingId} className={styles.section}>
      <h3 className={styles.heading} id={headingId}>
        {messages.shareLinks}
      </h3>
      <p className={styles.note}>{messages.shareLinksNote}</p>
      <ErrorText error={list.error} />
      {list.isPending && <p>{messages.loading}</p>}
      {/* A refusal can mean that the user may not see the links any more. */}
      {!list.error && (
        <ul className={styles.links}>
          {list.data?.map((link) => (
            <ShareLinkRow key={link.id} link={link} />
          ))}
        </ul>
      )}
      {list.hasNextPage && <ShowMoreButton list={list} />}
      <Button
        icon={Plus}
        onPress={() => {
          setIsCreating(true);
        }}
      >
        {messages.newShareLink}
      </Button>
      {isCreating && (
        <ShareLinkForm
          link={null}
          nodeId={nodeId}
          onClose={() => {
            setIsCreating(false);
          }}
        />
      )}
    </section>
  );
}
