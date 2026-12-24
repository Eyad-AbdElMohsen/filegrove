import type { UseMutationResult } from '@tanstack/react-query';
import { useNodeChange } from '../../drive/hooks/use-node-change.hook.js';

/** Cancels an upload that the queue does not have, and frees its space. */
export function useAbortUpload(): UseMutationResult<unknown, Error, string> {
  return useNodeChange({
    send: (api, uploadId: string) =>
      api.DELETE('/v1/uploads/{uploadId}', { params: { path: { uploadId } } }),
  });
}
