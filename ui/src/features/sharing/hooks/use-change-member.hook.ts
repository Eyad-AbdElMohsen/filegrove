import type { UseMutationResult } from '@tanstack/react-query';
import { useNodeChange } from '../../drive/hooks/use-node-change.hook.js';
import type { MemberChange } from '../types/member-change.type.js';

export function useChangeMember(
  nodeId: string,
): UseMutationResult<unknown, Error, MemberChange> {
  return useNodeChange((drive, { userId, role }: MemberChange) =>
    role
      ? drive.nodes.share(nodeId, { userId, role })
      : drive.nodes.unshare(nodeId, { userId }),
  );
}
