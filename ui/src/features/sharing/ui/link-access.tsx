import { useId } from 'react';
import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { CopyButton } from '../../../shared/ui/copy-button.js';
import { ErrorText } from '../../../shared/ui/error-text.js';
import { Select } from '../../../shared/ui/select.js';
import { useLinkAccess } from '../hooks/use-link-access.js';
import { useSetLinkAccess } from '../hooks/use-set-link-access.js';
import { useSharePageUrl } from '../hooks/use-share-page-url.js';
import { createLink } from '../utils/create-link.js';
import styles from './link-section.module.css';
import { RoleSource } from './role-source.js';

type LinkAccessProps = {
  isFolder: boolean;
  nodeId: string;
};

/** Opens an item to anyone who has its link. */
export function LinkAccess({
  isFolder,
  nodeId,
}: LinkAccessProps): ReactElement {
  const { messages, sharePageUrl: appPageUrl } = useFilegrove();
  const sharePageUrl = useSharePageUrl();
  const headingId = useId();
  const { data: access, error } = useLinkAccess(nodeId);
  const setAccess = useSetLinkAccess(nodeId);
  const role = access?.role === 'owner' ? 'editor' : (access?.role ?? 'off');
  // The highest role counts, so the item can only add to a folder above.
  const isOpenAbove = Boolean(
    access?.effectiveRole && access.sourceNodeId !== nodeId,
  );
  const options = [
    {
      label: isOpenAbove ? messages.sameAsFolder : messages.linkOff,
      value: 'off' as const,
    },
    { label: messages.roles.viewer, value: 'viewer' as const },
    { label: messages.roles.editor, value: 'editor' as const },
  ];

  function canChoose(newRole: typeof role): boolean {
    // Only a page of the app can lead editors to their drive, and the drive
    // only shows folders.
    return newRole !== 'editor' || (appPageUrl !== undefined && isFolder);
  }

  return (
    <section aria-labelledby={headingId} className={styles.section}>
      <div className={styles.header}>
        <h3 className={styles.heading} id={headingId}>
          {messages.anyoneWithLink}
        </h3>
        {access && (
          <Select
            label={messages.anyoneWithLink}
            onChange={(newRole) => {
              if (!setAccess.isPending) {
                setAccess.mutate(newRole === 'off' ? null : newRole);
              }
            }}
            options={options.filter(
              (option) => option.value === role || canChoose(option.value),
            )}
            value={role}
          />
        )}
      </div>
      <p className={styles.note}>{messages.linkAccessNote}</p>
      {access?.effectiveRole && isOpenAbove && (
        <div>
          <p>{messages.linkOpenAbove(messages.roles[access.effectiveRole])}</p>
          <RoleSource nodeId={nodeId} sourceNodeId={access.sourceNodeId} />
        </div>
      )}
      <ErrorText error={setAccess.error ?? error} />
      {access?.effectiveRole && sharePageUrl && (
        <CopyButton link={createLink(sharePageUrl, { node: nodeId })} />
      )}
    </section>
  );
}
