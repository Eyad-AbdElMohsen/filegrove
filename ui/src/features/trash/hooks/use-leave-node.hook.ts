import type { UseMutationResult } from '@tanstack/react-query';
import { useCurrentUser } from '../../drive/hooks/use-current-user.hook.js';
import { useNodeChange } from '../../drive/hooks/use-node-change.hook.js';

/** Gives up the role that someone else gave on an item. */
export function useLeaveNode(): UseMutationResult<unknown, Error, string> {
  const { data: user } = useCurrentUser();

  return useNodeChange({
    send: async (api, nodeId: string) => {
      if (!user) {
        throw new Error('The user is not loaded yet');
      }

      return api.DELETE('/v1/nodes/{nodeId}/grants/{externalId}', {
        params: { path: { nodeId, externalId: user.externalId } },
      });
    },
    describe: (nodeId) => ({ action: 'leave', nodeIds: [nodeId] }),
  });
}
