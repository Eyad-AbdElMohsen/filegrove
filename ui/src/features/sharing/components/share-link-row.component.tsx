import type { ShareLink } from '@filegrove/sdk';
import { Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { ReactElement } from 'react';
import { useLocale } from 'react-aria-components';
import { CopyButton } from '../../../common/components/copy-button.component.js';
import { IconButton } from '../../../common/components/icon-button.component.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import { useSharePageUrl } from '../hooks/use-share-page-url.hook.js';
import { createLink } from '../utilities/create-link.utility.js';
import { DeleteShareLink } from './delete-share-link.component.js';
import { ShareLinkForm } from './share-link-form.component.js';
import styles from './share-link-row.module.css';

export function ShareLinkRow({ link }: { link: ShareLink }): ReactElement {
  const { messages } = useFilegrove();
  const sharePageUrl = useSharePageUrl();
  const { locale } = useLocale();
  const [openPart, setOpenPart] = useState<'form' | 'question' | null>(null);

  function formatDay(date: string): string {
    return new Date(date).toLocaleDateString(locale, { dateStyle: 'medium' });
  }

  function closePart(): void {
    setOpenPart(null);
  }

  const name = messages.shareLinkFrom(
    // The time tells links of the same day apart.
    new Date(link.createdAt).toLocaleString(locale, {
      dateStyle: 'medium',
      timeStyle: 'short',
    }),
  );
  const facts = [
    !link.isActive && messages.linkInactive,
    link.expiresAt && messages.linkUntil(formatDay(link.expiresAt)),
    link.hasPassword && messages.linkHasPassword,
    !link.allowDownload && messages.linkOnlyShows,
  ].filter((fact) => typeof fact === 'string');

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
