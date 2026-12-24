import type { UseMutationResult } from '@tanstack/react-query';
import { useNodeChange } from '../../drive/hooks/use-node-change.hook.js';
import { TRASH_CHANGE_KEY } from '../constants/trash-change-key.constant.js';

/** Hides own items from everyone, until they are restored. */
export function useTrashNodes(): UseMutationResult<unknown, Error, string[]> {
  return useNodeChange({
    send: (api, nodeIds: string[]) =>
      api.POST('/v1/nodes/trash', { body: { nodeIds } }),
    describe: (nodeIds) => ({ action: 'trash', nodeIds }),
    mutationKey: TRASH_CHANGE_KEY,
  });
}
