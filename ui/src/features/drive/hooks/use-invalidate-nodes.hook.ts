import { useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import { DRIVE_QUERY_KEYS } from '../constants/drive-query-keys.constant.js';

/** Returns a function that loads every list again, and waits for that. */
export function useInvalidateNodes(): () => Promise<void> {
  const queryClient = useQueryClient();

  return useCallback(async () => {
    const filters = { queryKey: DRIVE_QUERY_KEYS.nodes };
    // A list that loads for the first time goes on with its old request, which
    // may have missed the change.
    const isFirstLoad =
      queryClient.isFetching({
        ...filters,
        predicate: ({ state }) => state.data === undefined,
      }) > 0;

    await queryClient.invalidateQueries(filters);

    if (isFirstLoad) {
      await queryClient.invalidateQueries(filters);
    }
  }, [queryClient]);
}
