import type { UseMutationResult } from '@tanstack/react-query';
import { useNodeChange } from '../../drive/hooks/use-node-change.hook.js';

export function useRenameNode(
  nodeId: string,
): UseMutationResult<unknown, Error, string> {
  return useNodeChange({
    send: (api, name: string) =>
      api.PATCH('/v1/nodes/{nodeId}', {
        params: { path: { nodeId } },
        body: { name },
      }),
    describe: () => ({ action: 'rename', nodeIds: [nodeId] }),
  });
}
