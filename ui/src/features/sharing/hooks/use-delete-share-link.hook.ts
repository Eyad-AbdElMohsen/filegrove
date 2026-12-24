import type { UseMutationResult } from '@tanstack/react-query';
import { useNodeChange } from '../../drive/hooks/use-node-change.hook.js';

export function useDeleteShareLink(
  nodeId: string,
): UseMutationResult<unknown, Error, string> {
  return useNodeChange({
    send: (api, shareLinkId: string) =>
      api.DELETE('/v1/share-links/{shareLinkId}', {
        params: { path: { shareLinkId } },
      }),
    describe: () => ({ action: 'share', nodeIds: [nodeId] }),
  });
}
