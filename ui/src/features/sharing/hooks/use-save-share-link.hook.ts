import type { UseMutationResult } from '@tanstack/react-query';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { useNodeChange } from '../../drive/hooks/use-node-change.hook.js';

/** Creates a link, or changes the one with the id. */
export function useSaveShareLink(
  nodeId: string,
  shareLinkId: string | undefined,
): UseMutationResult<unknown, Error, Schemas['UpdateShareLinkDto']> {
  return useNodeChange({
    send: async (api, body: Schemas['UpdateShareLinkDto']) =>
      shareLinkId === undefined
        ? api.POST('/v1/nodes/{nodeId}/share-links', {
            params: { path: { nodeId } },
            body: { allowDownload: true, ...body },
          })
        : api.PATCH('/v1/share-links/{shareLinkId}', {
            params: { path: { shareLinkId } },
            body,
          }),
    describe: () => ({ action: 'share', nodeIds: [nodeId] }),
  });
}
