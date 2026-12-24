import { useState } from 'react';
import type { ReactElement } from 'react';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { Button } from '../../../common/components/button.component.js';
import { Select } from '../../../common/components/select.component.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import type { AppUser } from '../../../types/app-user.type.js';
import type { MemberChange } from '../types/member-change.type.js';
import styles from './new-member.module.css';

/** The person that the user has picked, before anything is shared. */
export function NewMember({
  isPending,
  onAdd,
  onCancel,
  person: { details, externalId, name },
}: {
  isPending: boolean;
  onAdd: (change: MemberChange) => void;
  onCancel: () => void;
  person: AppUser;
}): ReactElement {
  const { messages } = useFilegrove();
  const [role, setRole] = useState<Schemas['SetGrantDto']['role']>('viewer');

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
          onAdd({ externalId, role });
        }}
        variant="primary"
      >
        {messages.actions.share}
      </Button>
    </div>
  );
}
