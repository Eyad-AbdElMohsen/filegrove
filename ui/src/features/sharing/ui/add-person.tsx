import type { FoundUser } from '@filegrove/sdk';
import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { useSession } from '../../../shared/hooks/use-session.js';
import type { MemberChange } from '../types.js';
import { NewMember } from './new-member.js';
import { PersonPicker } from './person-picker.js';

type AddPersonProps = {
  isPending: boolean;
  /** People who cannot be added again. */
  listedIds: string[];
  onAdd: (change: MemberChange) => void;
  onCancel: () => void;
  onPick: (person: FoundUser) => void;
  /** Null until the user has picked someone. */
  person: FoundUser | null;
};

/** Finds someone, and then asks what they may do. */
export function AddPerson({
  isPending,
  listedIds,
  onAdd,
  onCancel,
  onPick,
  person,
}: AddPersonProps): ReactElement | null {
  const { messages } = useFilegrove();
  const { data: session } = useSession();

  if (person) {
    return (
      <NewMember
        isPending={isPending}
        onAdd={onAdd}
        onCancel={onCancel}
        person={person}
      />
    );
  }

  // Not every app lets its users find each other.
  return session?.canSearchUsers ? (
    <PersonPicker
      excludedIds={[...listedIds, session.userId]}
      label={messages.addPerson}
      onPick={onPick}
    />
  ) : null;
}
