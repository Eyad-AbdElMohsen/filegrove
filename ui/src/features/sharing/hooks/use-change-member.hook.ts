import type { UseMutationResult } from '@tanstack/react-query';
import { useNodeChange } from '../../drive/hooks/use-node-change.hook.js';
import type { MemberChange } from '../types/member-change.type.js';

export function useChangeMember(
  nodeId: string,
): UseMutationResult<unknown, Error, MemberChange> {
  return useNodeChange({
    send: async (api, { userId, role }: MemberChange) => {
      const params = { path: { userId, nodeId } };

      return role
        ? api.PUT('/v1/nodes/{nodeId}/grants/{userId}', {
            params,
            body: { role },
          })
        : api.DELETE('/v1/nodes/{nodeId}/grants/{userId}', { params });
    },
    describe: () => ({ action: 'share', nodeIds: [nodeId] }),
  });
}
