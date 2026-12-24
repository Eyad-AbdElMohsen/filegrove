import { useState } from 'react';
import type { ReactElement } from 'react';
import { Button } from '../../../common/components/button.component.js';
import { ErrorText } from '../../../common/components/error-text.component.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import type { AppUser } from '../../../types/app-user.type.js';
import { useCurrentUser } from '../../drive/hooks/use-current-user.hook.js';
import { useChangeMember } from '../hooks/use-change-member.hook.js';
import { useMembers } from '../hooks/use-members.hook.js';
import type { MemberChange } from '../types/member-change.type.js';
import { MemberRow } from './member-row.component.js';
import { NewMember } from './new-member.component.js';
import styles from './people.module.css';
import { PersonPicker } from './person-picker.component.js';

/** Everyone with an account who can open an item, and a way to add more. */
export function People({ nodeId }: { nodeId: string }): ReactElement {
  const { messages, searchUsers } = useFilegrove();
  const { data: user } = useCurrentUser();
  const members = useMembers(nodeId);
  const changeMember = useChangeMember(nodeId);
  const [person, setPerson] = useState<AppUser | null>(null);

  function change(memberChange: MemberChange): void {
    // Disabling the controls meanwhile would lose the focus.
    if (!changeMember.isPending) {
      changeMember.mutate(memberChange, {
        onSuccess: () => {
          setPerson(null);
        },
      });
    }
  }

  return (
    <>
      {searchUsers && !person && (
        <PersonPicker
          excludedIds={(members.data ?? [])
            .filter(
              ({ role, sourceNodeId }) =>
                role === 'owner' || sourceNodeId === nodeId,
            )
            .map(({ externalId }) => externalId)
            .concat(user?.externalId ?? [])}
          onPick={setPerson}
        />
      )}
      {person && (
        <NewMember
          isPending={changeMember.isPending}
          onAdd={change}
          onCancel={() => {
            changeMember.reset();
            setPerson(null);
          }}
          person={person}
        />
      )}
      <ErrorText error={changeMember.error ?? members.error} />
      {members.isPending && <p>{messages.loading}</p>}
      <ul className={styles.members}>
        {members.data?.map((member) => (
          <MemberRow
            key={member.externalId}
            member={member}
            nodeId={nodeId}
            onChange={change}
          />
        ))}
      </ul>
      {members.hasNextPage && (
        <Button
          isPending={members.isFetchingNextPage}
          onPress={() => void members.fetchNextPage()}
          variant="quiet"
        >
          {messages.showMore}
        </Button>
      )}
    </>
  );
}
