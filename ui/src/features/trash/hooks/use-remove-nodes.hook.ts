import type { UseMutationResult } from '@tanstack/react-query';
import { useNodeChange } from '../../drive/hooks/use-node-change.hook.js';

/** Sends items of others back from the own drive to theirs. */
export function useRemoveNodes(): UseMutationResult<unknown, Error, string[]> {
  return useNodeChange({
    send: (api, nodeIds: string[]) =>
      api.POST('/v1/nodes/remove', { body: { nodeIds } }),
    describe: (nodeIds) => ({ action: 'remove', nodeIds }),
  });
}
