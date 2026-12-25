import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { UseMutationResult } from '@tanstack/react-query';
import { useDrive } from '../../../connection/hooks/use-drive.hook.js';
import { DRIVE_QUERY_KEYS } from '../../drive/constants/drive-query-keys.constant.js';

/** Cancels an upload that the queue does not have, and frees its space. */
export function useAbortUpload(): UseMutationResult<unknown, Error, string> {
  const drive = useDrive();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (uploadId) =>
      drive.fetch(`/v1/uploads/${uploadId}`, { method: 'DELETE' }),
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: DRIVE_QUERY_KEYS.nodes }),
  });
}
