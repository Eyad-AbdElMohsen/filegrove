import type { UseMutationResult } from '@tanstack/react-query';
import { useNodeChange } from '../../drive/hooks/use-node-change.hook.js';

export function useDeleteShareLink(): UseMutationResult<
  unknown,
  Error,
  string
> {
  return useNodeChange((api, shareLinkId) =>
    api.DELETE('/v1/share-links/{shareLinkId}', {
      params: { path: { shareLinkId } },
    }),
  );
}
