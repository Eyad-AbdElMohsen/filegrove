import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { FilegroveApiError } from '../../api/errors/filegrove-api.error.js';
import { shouldRetry } from '../../api/utilities/should-retry.utility.js';
import type { FilegroveFailure } from '../../types/filegrove-failure.type.js';

const FRESH_MILLISECONDS = 30 * 1000;

/** Each drive has its own cache, apart from the one the app may have. */
export function useQueryClient(
  reportFailure: (failure: FilegroveFailure) => void,
): QueryClient {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        queryCache: new QueryCache({
          onError: (error) => {
            reportFailure(describeFailure(error));
          },
        }),
        mutationCache: new MutationCache({
          onError: (error) => {
            reportFailure(describeFailure(error));
          },
        }),
        defaultOptions: {
          queries: { retry: shouldRetry, staleTime: FRESH_MILLISECONDS },
        },
      }),
  );

  return queryClient;
}

function describeFailure(error: Error): FilegroveFailure {
  return error instanceof FilegroveApiError
    ? { code: error.code, status: error.status }
    : { code: 'UNKNOWN', status: null };
}
