import type { ReactElement } from 'react';
import { useState } from 'react';
import type { FoundUser } from '@filegrove/sdk';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { ErrorText } from '../../../shared/ui/error-text.js';
import { ShowMoreButton } from '../../../shared/ui/show-more-button.js';
import { useChangeMember } from '../hooks/use-change-member.js';
import { useMembers } from '../hooks/use-members.js';
import type { MemberChange } from '../types.js';
import { getListedIds } from '../utils/get-listed-ids.js';
import { AddPerson } from './add-person.js';
import { MemberRow } from './member-row.js';
import styles from './people.module.css';

type PeopleProps = { nodeId: string };

/** Everyone with an account who can open an item, and a way to add more. */
export function People({ nodeId }: PeopleProps): ReactElement {
  const { messages } = useFilegrove();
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
      <AddPerson
        isPending={changeMember.isPending}
        // The list below changes the role of those who are in it.
        listedIds={getListedIds(members.data ?? [], nodeId)}
        onAdd={change}
        onCancel={() => {
          changeMember.reset();
          setPerson(null);
        }}
        onPick={setPerson}
        person={person}
      />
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
