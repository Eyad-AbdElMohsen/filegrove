import type { ShareInput } from '@filegrove/sdk';
import { useId } from 'react';
import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { CopyButton } from '../../../shared/ui/copy-button.js';
import { ErrorText } from '../../../shared/ui/error-text.js';
import { createLink, useSharePageUrl } from '../../share-links/index.js';
import { useLinkAccess } from '../hooks/use-link-access.js';
import { useSetLinkAccess } from '../hooks/use-set-link-access.js';
import { getAccessAbove } from '../utils/get-access-above.js';
import { LinkAccessSelect } from './link-access-select.js';
import { LinkOpenAbove } from './link-open-above.js';
import styles from '../../../shared/ui/link-section.module.css';

type LinkAccessProps = {
  isFolder: boolean;
  nodeId: string;
};

/** Opens an item to anyone who has its link. */
export function LinkAccess({
  isFolder,
  nodeId,
}: LinkAccessProps): ReactElement {
  const { messages } = useFilegrove();
  const sharePageUrl = useSharePageUrl();
  const headingId = useId();
  const { data: access, error } = useLinkAccess(nodeId);
  const setAccess = useSetLinkAccess(nodeId);
  const accessAbove = access ? getAccessAbove(access, nodeId) : null;

  function change(newRole: ShareInput['role'] | null): void {
    if (!setAccess.isPending) {
      setAccess.mutate(newRole);
    }
  }

  return (
    <section aria-labelledby={headingId} className={styles.section}>
      <div className={styles.header}>
        <h3 className={styles.heading} id={headingId}>
          {messages.anyoneWithLink}
        </h3>
        {access && (
          <LinkAccessSelect
            access={access}
            isFolder={isFolder}
            isOpenAbove={accessAbove !== null}
            onChange={change}
          />
        )}
      </div>
      <p className={styles.note}>{messages.linkAccessNote}</p>
      {accessAbove && <LinkOpenAbove {...accessAbove} nodeId={nodeId} />}
      <ErrorText error={setAccess.error ?? error} />
      {access?.effectiveRole && sharePageUrl && (
        <CopyButton link={createLink(sharePageUrl, { node: nodeId })} />
      )}
    </section>
  );
}
