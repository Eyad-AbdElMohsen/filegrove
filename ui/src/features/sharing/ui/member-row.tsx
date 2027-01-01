import type { Member } from '@filegrove/sdk';
import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { useSession } from '../../../shared/hooks/use-session.js';
import type { MemberChange } from '../types.js';
import { MemberRoleSelect } from './member-role-select.js';
import styles from './member-row.module.css';
import { RoleSource } from './role-source.js';

type MemberRowProps = {
  member: Member;
  nodeId: string;
  onChange: (change: MemberChange) => void;
};

/** Someone who can open the item, and what they may do. */
export function MemberRow({
  member,
  nodeId,
  onChange,
}: MemberRowProps): ReactElement {
  const { name, role, sourceNodeId, userId } = member;
  const { messages } = useFilegrove();
  const { data: session } = useSession();
  const isMe = userId === session?.userId;
  // A role from above is changed there. The own access has its own action.
  const canChange = sourceNodeId === nodeId && !isMe;

  return (
    <li className={styles.member}>
      <div className={styles.person}>
        <bdi>{isMe ? messages.me : name}</bdi>
        {role !== 'owner' && (
          <RoleSource nodeId={nodeId} sourceNodeId={sourceNodeId} />
        )}
      </div>
      {role !== 'owner' && canChange ? (
        <MemberRoleSelect
          member={{ ...member, role }}
          nodeId={nodeId}
          onChange={onChange}
        />
      ) : (
        <span className={styles.role}>{messages.roles[role]}</span>
      )}
    </li>
  );
}
