import type { ShareLink } from '@filegrove/sdk';
import { Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { ReactElement } from 'react';
import { useLocale } from 'react-aria-components';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { CopyButton } from '../../../shared/ui/copy-button.js';
import { IconButton } from '../../../shared/ui/icon-button.js';
import { useSharePageUrl } from '../hooks/use-share-page-url.js';
import { createLink } from '../utils/create-link.js';
import { describeShareLink } from '../utils/describe-share-link.js';
import { DeleteShareLink } from './delete-share-link.js';
import { ShareLinkForm } from './share-link-form.js';
import styles from './share-link-row.module.css';

type ShareLinkRowProps = { link: ShareLink };

/** One share link, with its form or the question before it is deleted. */
export function ShareLinkRow({ link }: ShareLinkRowProps): ReactElement {
  const { messages } = useFilegrove();
  const sharePageUrl = useSharePageUrl();
  const { locale } = useLocale();
  const [openPart, setOpenPart] = useState<'form' | 'question' | null>(null);

  function closePart(): void {
    setOpenPart(null);
  }

  const { facts, name } = describeShareLink(link, messages, locale);

  return (
    <li className={styles.link}>
      <div className={styles.line}>
        <div className={styles.details}>
          <p>{name}</p>
          <p className={styles.facts}>{facts.join(' · ')}</p>
        </div>
        <IconButton
          icon={Pencil}
          label={messages.editLink(name)}
          onPress={() => {
            setOpenPart('form');
          }}
        />
        <IconButton
          icon={Trash2}
          label={messages.deleteLink(name)}
          onPress={() => {
            setOpenPart('question');
          }}
        />
      </div>
      {link.isActive && sharePageUrl && (
        <CopyButton link={createLink(sharePageUrl, { share: link.token })} />
      )}
      {openPart === 'form' && (
        <ShareLinkForm link={link} nodeId={link.nodeId} onClose={closePart} />
      )}
      {openPart === 'question' && (
        <DeleteShareLink onCancel={closePart} shareLinkId={link.id} />
      )}
    </li>
  );
}
