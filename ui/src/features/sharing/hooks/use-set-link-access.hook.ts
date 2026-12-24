import type { UseMutationResult } from '@tanstack/react-query';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { useNodeChange } from '../../drive/hooks/use-node-change.hook.js';

/** Turns the link of an item on, or off with null. */
export function useSetLinkAccess(
  nodeId: string,
): UseMutationResult<unknown, Error, Schemas['SetLinkAccessDto']['role']> {
  return useNodeChange({
    send: (api, role: Schemas['SetLinkAccessDto']['role']) =>
      api.PUT('/v1/nodes/{nodeId}/link-access', {
        params: { path: { nodeId } },
        body: { role },
      }),
    describe: () => ({ action: 'share', nodeIds: [nodeId] }),
  });
}
