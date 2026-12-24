import type { UseMutationResult } from '@tanstack/react-query';
import { useNodeChange } from '../../drive/hooks/use-node-change.hook.js';
import type { MemberChange } from '../types/member-change.type.js';

export function useChangeMember(
  nodeId: string,
): UseMutationResult<unknown, Error, MemberChange> {
  return useNodeChange({
    send: async (api, { externalId, role }: MemberChange) => {
      const params = { path: { externalId, nodeId } };

      return role
        ? api.PUT('/v1/nodes/{nodeId}/grants/{externalId}', {
            params,
            body: { role },
          })
        : api.DELETE('/v1/nodes/{nodeId}/grants/{externalId}', { params });
    },
    describe: () => ({ action: 'share', nodeIds: [nodeId] }),
  });
}
