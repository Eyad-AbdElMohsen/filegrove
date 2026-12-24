import type { ReactElement } from 'react';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { Select } from '../../../common/components/select.component.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import { useNodeDetails } from '../../drive/hooks/use-node-details.hook.js';
import { useCurrentUser } from '../../drive/hooks/use-current-user.hook.js';
import type { MemberChange } from '../types/member-change.type.js';
import styles from './member-row.module.css';
import { RoleSource } from './role-source.component.js';

export function MemberRow({
  member: { externalId, name, role, sourceNodeId },
  nodeId,
  onChange,
}: {
  member: Schemas['MemberResponseDto'];
  nodeId: string;
  onChange: (change: MemberChange) => void;
}): ReactElement {
  const { messages } = useFilegrove();
  const { data: user } = useCurrentUser();
  const { data: node } = useNodeDetails(nodeId);
  const isMe = externalId === user?.externalId;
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
              externalId,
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
