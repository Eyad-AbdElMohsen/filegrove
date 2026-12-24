import { Plus } from 'lucide-react';
import { useId, useState } from 'react';
import type { ReactElement } from 'react';
import { Button } from '../../../common/components/button.component.js';
import { ErrorText } from '../../../common/components/error-text.component.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import { useShareLinks } from '../hooks/use-share-links.hook.js';
import styles from './link-section.module.css';
import { ShareLinkForm } from './share-link-form.component.js';
import { ShareLinkRow } from './share-link-row.component.js';

/** Links that only show an item, with a password or an end of their own. */
export function ShareLinks({ nodeId }: { nodeId: string }): ReactElement {
  const { messages, sharePageUrl } = useFilegrove();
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
      {list.hasNextPage && (
        <Button
          isPending={list.isFetchingNextPage}
          onPress={() => void list.fetchNextPage()}
          variant="quiet"
        >
          {messages.showMore}
        </Button>
      )}
      {sharePageUrl && (
        <Button
          icon={Plus}
          onPress={() => {
            setIsCreating(true);
          }}
        >
          {messages.newShareLink}
        </Button>
      )}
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
