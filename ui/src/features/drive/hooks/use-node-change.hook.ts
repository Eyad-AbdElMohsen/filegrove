import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { MutationKey, UseMutationResult } from '@tanstack/react-query';
import type { ApiClient } from '../../../api/types/api-client.type.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import { DRIVE_QUERY_KEYS } from '../constants/drive-query-keys.constant.js';

/**
 * Sends a change of items to core, and then loads every list again. It is
 * pending until the lists are new. A refused change also means old lists.
 */
export function useNodeChange<Input>(
  sendChange: (api: ApiClient, input: Input) => Promise<unknown>,
  /** For finding the change while it is pending. */
  mutationKey?: MutationKey,
): UseMutationResult<unknown, Error, Input> {
  const { api } = useFilegrove();
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey,
    // Some changes have a password, which must not stay in the memory.
    gcTime: 0,
    mutationFn: (input) => sendChange(api, input),
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: DRIVE_QUERY_KEYS.nodes }),
  });
}
