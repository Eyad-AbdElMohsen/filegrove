import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { shouldRetry } from '../../api/utilities/should-retry.utility.js';

const FRESH_MILLISECONDS = 30 * 1000;

/** Each drive has its own cache, apart from the one the app may have. */
export function useQueryClient(
  reportFailure: (error: Error) => void,
): QueryClient {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        queryCache: new QueryCache({ onError: reportFailure }),
        mutationCache: new MutationCache({ onError: reportFailure }),
        defaultOptions: {
          queries: { retry: shouldRetry, staleTime: FRESH_MILLISECONDS },
        },
      }),
  );

  return queryClient;
}
