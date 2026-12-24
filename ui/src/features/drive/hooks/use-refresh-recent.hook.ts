import { useQueryClient } from '@tanstack/react-query';
import { DRIVE_QUERY_KEYS } from '../constants/drive-query-keys.constant.js';

/** Returns a function for when the user has opened a file. */
export function useRefreshRecent(): () => void {
  const queryClient = useQueryClient();

  return () => {
    void queryClient.invalidateQueries({
      queryKey: DRIVE_QUERY_KEYS.sectionNodes('recent'),
    });
  };
}
