import type { FoundUser, ShareInput } from '@filegrove/sdk';
import { useState } from 'react';
import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { Button } from '../../../shared/ui/button.js';
import { Select } from '../../../shared/ui/select.js';
import type { MemberChange } from '../types.js';
import styles from './new-member.module.css';

type NewMemberProps = {
  isPending: boolean;
  onAdd: (change: MemberChange) => void;
  onCancel: () => void;
  person: FoundUser;
};

/** The person that the user has picked, before anything is shared. */
export function NewMember({
  isPending,
  onAdd,
  onCancel,
  person: { details, id, name },
}: NewMemberProps): ReactElement {
  const { messages } = useFilegrove();
  const [role, setRole] = useState<ShareInput['role']>('viewer');

  return (
    <div className={styles.newMember}>
      <div className={styles.name}>
        <bdi>{name}</bdi>
        {details && (
          <p className={styles.details}>
            <bdi>{details}</bdi>
          </p>
        )}
      </div>
      <Select
        autoFocus
        label={messages.roleOf(name)}
        onChange={setRole}
        options={[
          { label: messages.roles.viewer, value: 'viewer' },
          { label: messages.roles.editor, value: 'editor' },
        ]}
        value={role}
      />
      <Button onPress={onCancel}>{messages.cancel}</Button>
      <Button
        isPending={isPending}
        onPress={() => {
          onAdd({ userId: id, role });
        }}
        variant="primary"
      >
        {messages.actions.share}
      </Button>
    </div>
  );
}
