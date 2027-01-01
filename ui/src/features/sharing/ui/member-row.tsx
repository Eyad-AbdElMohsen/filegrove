import type { Member } from '@filegrove/sdk';
import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { useSession } from '../../../shared/hooks/use-session.js';
import { Select } from '../../../shared/ui/select.js';
import { useNodeDetails } from '../../items/index.js';
import type { MemberChange } from '../types.js';
import styles from './member-row.module.css';
import { RoleSource } from './role-source.js';

type MemberRowProps = {
  member: Member;
  nodeId: string;
  onChange: (change: MemberChange) => void;
};

export function MemberRow({
  member: { userId, name, role, sourceNodeId },
  nodeId,
  onChange,
}: MemberRowProps): ReactElement {
  const { messages } = useFilegrove();
  const { data: session } = useSession();
  const { data: node } = useNodeDetails(nodeId);
  const isMe = userId === session?.userId;
  // A role from above is changed there. The own access has its own action.
  const canChange = role !== 'owner' && sourceNodeId === nodeId && !isMe;

  return (
    <li className={styles.member}>
      <div className={styles.person}>
        <bdi>{isMe ? messages.me : name}</bdi>
        {role !== 'owner' && (
          <RoleSource nodeId={nodeId} sourceNodeId={sourceNodeId} />
        )}
      </div>
      {canChange ? (
        <Select
          label={messages.roleOf(name)}
          onChange={(newRole) => {
            onChange({
              userId,
              role: newRole === 'none' ? null : newRole,
            });
          }}
          options={[
            { label: messages.roles.viewer, value: 'viewer' },
            { label: messages.roles.editor, value: 'editor' },
            {
              // Then a role from a folder above counts, which can be higher.
              label: node?.parentId
                ? messages.sameAsFolder
                : messages.removeAccess,
              value: 'none',
            },
          ]}
          value={role}
        />
      ) : (
        <span className={styles.role}>{messages.roles[role]}</span>
      )}
    </li>
  );
}
