import { FilegroveError } from '@filegrove/sdk';
import { useQuery } from '@tanstack/react-query';
import { useId, useState } from 'react';
import { createApiClient } from '../../../api/services/api-client.service.js';
import { shouldRetry } from '../../../api/utilities/should-retry.utility.js';
import { SharedItemsService } from '../services/shared-items.service.js';
import type { SharedItemReader } from '../types/shared-item-reader.type.js';
import type { SharedItem } from '../types/shared-item.type.js';
import type { SharedTarget } from '../types/shared-target.type.js';

/** How often a page that stays open asks if its link still works. */
const CHECK_MILLISECONDS = 5 * 60 * 1000;

/** Opens a link, and again shortly before core would end the visit. */
export function useSharedItem(
  apiUrl: string,
  target: SharedTarget,
): {
  error: Error | null;
  isPending: boolean;
  /** Undefined until core has answered. */
  item: SharedItem | undefined;
  needsPassword: boolean;
  reader: SharedItemReader;
  retry: () => void;
  tryPassword: (password: string) => void;
} {
  const visitId = useId();
  const [service] = useState(
    () => new SharedItemsService(createApiClient(apiUrl), target),
  );
  const [attempt, setAttempt] = useState<{ count: number; password?: string }>({
    count: 0,
  });

  const { data, error, isFetching, refetch } = useQuery({
    // The password stays out of the key.
    queryKey: ['shared-item', target, attempt.count],
    queryFn: ({ signal }) => service.open(attempt.password, signal),
    gcTime: 0,
    retry: shouldRetry,
    staleTime: ({ state }) => getVisitMilliseconds(state.data),
    refetchInterval: ({ state }) => getVisitMilliseconds(state.data),
  });

  /** The visit can end early, such as after a new password. */
  async function read<Result>(send: () => Promise<Result>): Promise<Result> {
    try {
      return await send();
    } catch (error) {
      const hasVisitEnded = hasCode(error, 'INVALID_VISITOR_TOKEN');

      // An open item can be gone too. Then everything has to leave the screen.
      if (
        !hasVisitEnded &&
        !(target.kind === 'node' && hasCode(error, 'NODE_NOT_FOUND'))
      ) {
        throw error;
      }

      const visit = await refetch({ cancelRefetch: false });

      if (!hasVisitEnded || !visit.data || visit.error) {
        throw error;
      }
    }

    return send();
  }

  return {
    error,
    isPending: isFetching,
    item: data ?? undefined,
    needsPassword:
      data === null ||
      hasCode(error, 'WRONG_PASSWORD') ||
      (attempt.count > 0 && !data),
    reader: {
      visitId,
      getFileUrl: (...input) => read(() => service.getFileUrl(...input)),
      listFolder: (...input) => read(() => service.listFolder(...input)),
    },
    retry: () => void refetch(),
    tryPassword: (password) => {
      setAttempt({ count: attempt.count + 1, password });
    },
  };
}

/** A bit less than what core allows. */
function getVisitMilliseconds(item: SharedItem | null | undefined): number {
  return item?.expiresInSeconds
    ? item.expiresInSeconds * 0.9 * 1000
    : CHECK_MILLISECONDS;
}

function hasCode(error: unknown, code: FilegroveError['code']): boolean {
  return error instanceof FilegroveError && error.code === code;
}
