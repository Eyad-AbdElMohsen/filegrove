import { useId } from 'react';
import type { ReactElement } from 'react';
import { CopyButton } from '../../../common/components/copy-button.component.js';
import { ErrorText } from '../../../common/components/error-text.component.js';
import { Select } from '../../../common/components/select.component.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import { useLinkAccess } from '../hooks/use-link-access.hook.js';
import { useSetLinkAccess } from '../hooks/use-set-link-access.hook.js';
import { createLink } from '../utilities/create-link.utility.js';
import { RoleSource } from './role-source.component.js';
import styles from './link-section.module.css';

/** Opens an item to anyone who has its link. */
export function LinkAccess({ nodeId }: { nodeId: string }): ReactElement {
  const { messages, sharePageUrl } = useFilegrove();
  const headingId = useId();
  const { data: access, error } = useLinkAccess(nodeId);
  const setAccess = useSetLinkAccess(nodeId);
  const role = access?.role === 'owner' ? 'editor' : (access?.role ?? 'off');
  // The highest role counts, so the item can only add to a folder above.
  const isOpenAbove = Boolean(
    access?.effectiveRole && access.sourceNodeId !== nodeId,
  );
  const canMakeLinks = sharePageUrl !== undefined;
  const options = [
    {
      label: isOpenAbove ? messages.sameAsFolder : messages.linkOff,
      value: 'off' as const,
    },
    { label: messages.roles.viewer, value: 'viewer' as const },
    { label: messages.roles.editor, value: 'editor' as const },
  ];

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
            // Without a page to open it, a link can only be turned off.
            options={options.filter(
              ({ value }) => canMakeLinks || value === 'off' || value === role,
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
