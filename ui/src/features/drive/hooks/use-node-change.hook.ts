import type { DriveClient } from '@filegrove/sdk';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { MutationKey, UseMutationResult } from '@tanstack/react-query';
import { useDrive } from '../../../connection/hooks/use-drive.hook.js';
import { DRIVE_QUERY_KEYS } from '../constants/drive-query-keys.constant.js';

/** Changes items, and is pending until the lists are new. */
export function useNodeChange<Input>(
  send: (drive: DriveClient, input: Input) => Promise<unknown>,
  /** For finding the change while it is pending. */
  mutationKey?: MutationKey,
): UseMutationResult<unknown, Error, Input> {
  const drive = useDrive();
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey,
    // Some changes have a password, which must not stay in the memory.
    gcTime: 0,
    mutationFn: (input) => send(drive, input),
    onSettled: (_, error) =>
      queryClient.invalidateQueries(
        { queryKey: DRIVE_QUERY_KEYS.nodes },
        // After a success, `useDriveChanges` already loads them, so this only
        // waits. A refused change also means old lists.
        { cancelRefetch: error !== null },
      ),
  });
}
