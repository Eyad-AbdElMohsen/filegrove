import type { Member } from '@filegrove/sdk';
import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { Select } from '../../../shared/ui/select.js';
import { useNodeDetails } from '../../items/index.js';
import type { MemberChange } from '../types.js';

type MemberRoleSelectProps = {
  member: Member & { role: 'editor' | 'viewer' };
  nodeId: string;
  onChange: (change: MemberChange) => void;
};

/** Changes what someone may do, or takes it away. */
export function MemberRoleSelect({
  member: { name, role, userId },
  nodeId,
  onChange,
}: MemberRoleSelectProps): ReactElement {
  const { messages } = useFilegrove();
  const { data: node } = useNodeDetails(nodeId);

  return (
    <Select
      label={messages.roleOf(name)}
      onChange={(newRole) => {
        onChange({ userId, role: newRole === 'none' ? null : newRole });
      }}
      options={[
        { label: messages.roles.viewer, value: 'viewer' },
        { label: messages.roles.editor, value: 'editor' },
        {
          // Then a role from a folder above counts, which can be higher.
          label: node?.parentId ? messages.sameAsFolder : messages.removeAccess,
          value: 'none',
        },
      ]}
      value={role}
    />
  );
}
