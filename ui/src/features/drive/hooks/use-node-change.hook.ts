import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { UseMutationResult } from '@tanstack/react-query';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import { DRIVE_QUERY_KEYS } from '../constants/drive-query-keys.constant.js';
import type { NodeChange } from '../types/node-change.type.js';

/**
 * Sends a change of items to core, tells the app, and loads every list again.
 * It is pending until the lists are new. A refused change also means old lists.
 */
export function useNodeChange<Input, Data>({
  describe,
  mutationKey,
  send,
}: NodeChange<Input, Data>): UseMutationResult<unknown, Error, Input> {
  const { api, reportChange } = useFilegrove();
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey,
    // Some changes have a password, which must not stay in the memory.
    gcTime: 0,
    mutationFn: (input) => send(api, input),
    onSuccess: ({ data }, input) => {
      const change = describe?.(input, data);

      if (change) {
        reportChange(change);
      }
    },
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: DRIVE_QUERY_KEYS.nodes }),
  });
}
