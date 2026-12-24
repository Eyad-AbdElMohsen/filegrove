import type { UseMutationResult } from '@tanstack/react-query';
import { useNodeChange } from '../../drive/hooks/use-node-change.hook.js';
import { TRASH_CHANGE_KEY } from '../constants/trash-change-key.constant.js';

/** Puts own items back where they were. */
export function useRestoreNodes(): UseMutationResult<unknown, Error, string[]> {
  return useNodeChange(
    (api, nodeIds) => api.POST('/v1/nodes/restore', { body: { nodeIds } }),
    TRASH_CHANGE_KEY,
  );
}
