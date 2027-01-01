import type { Member } from '@filegrove/sdk';

/** People whose role is changed in their row. Nobody has to add them again. */
export function getListedIds(members: Member[], nodeId: string): string[] {
  return members
    .filter(
      ({ role, sourceNodeId }) => role === 'owner' || sourceNodeId === nodeId,
    )
    .map(({ userId }) => userId);
}
