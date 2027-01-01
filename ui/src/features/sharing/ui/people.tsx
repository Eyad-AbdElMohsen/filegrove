import type { FoundUser } from '@filegrove/sdk';
import { useState } from 'react';
import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { useSession } from '../../../shared/hooks/use-session.js';
import { ErrorText } from '../../../shared/ui/error-text.js';
import { ShowMoreButton } from '../../../shared/ui/show-more-button.js';
import { useChangeMember } from '../hooks/use-change-member.js';
import { useMembers } from '../hooks/use-members.js';
import type { MemberChange } from '../types.js';
import { MemberRow } from './member-row.js';
import { NewMember } from './new-member.js';
import styles from './people.module.css';
import { PersonPicker } from './person-picker.js';

type PeopleProps = { nodeId: string };

/** Everyone with an account who can open an item, and a way to add more. */
export function People({ nodeId }: PeopleProps): ReactElement {
  const { messages } = useFilegrove();
  const { data: session } = useSession();
  const members = useMembers(nodeId);
  const changeMember = useChangeMember(nodeId);
  const [person, setPerson] = useState<FoundUser | null>(null);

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
      {session?.canSearchUsers && !person && (
        <PersonPicker
          // The list below changes the role of those who are in it.
          excludedIds={(members.data ?? [])
            .filter(
              ({ role, sourceNodeId }) =>
                role === 'owner' || sourceNodeId === nodeId,
            )
            .map(({ userId }) => userId)
            .concat(session.userId)}
          label={messages.addPerson}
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
            key={member.userId}
            member={member}
            nodeId={nodeId}
            onChange={change}
          />
        ))}
      </ul>
      {members.hasNextPage && <ShowMoreButton list={members} />}
    </>
  );
}
