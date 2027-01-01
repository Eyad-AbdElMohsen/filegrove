import { VisitorClient } from '@filegrove/sdk';
import type { OpenedLink, SharedLink } from '@filegrove/sdk';
import { useQuery } from '@tanstack/react-query';
import { useId, useState } from 'react';
import { createSharedItemReader } from '../services/create-shared-item-reader.js';
import type { SharedItemReader } from '../types.js';
import { hasErrorCode } from '../utils/has-error-code.js';

type SharedItem = {
  error: Error | null;
  isPending: boolean;

  /** Undefined until core has answered. */
  item: OpenedLink | undefined;
  needsPassword: boolean;
  reader: SharedItemReader;
  retry: () => void;
  tryPassword: (password: string) => void;
};

/** How often a page that stays open asks if its link still works. */
const CHECK_MILLISECONDS = 5 * 60 * 1000;

/** Opens a link, and again shortly before core would end the visit. */
export function useSharedItem(apiUrl: string, link: SharedLink): SharedItem {
  const visitId = useId();
  const [visitor] = useState(() => new VisitorClient({ apiUrl, link }));
  const [attempt, setAttempt] = useState<{ count: number; password?: string }>({
    count: 0,
  });

  const { data, error, isFetching, refetch } = useQuery({
    // The link and the password stay out of the key.
    queryKey: ['shared-item', visitId, attempt.count],
    queryFn: ({ signal }) =>
      openLink(visitor, { password: attempt.password, signal }),
    gcTime: 0,
    staleTime: ({ state }) => getVisitMilliseconds(state.data),
    refetchInterval: ({ state }) => getVisitMilliseconds(state.data),
  });

  return {
    error,
    isPending: isFetching,
    item: data ?? undefined,
    needsPassword:
      data === null ||
      hasErrorCode(error, 'WRONG_PASSWORD') ||
      (attempt.count > 0 && !data),
    reader: createSharedItemReader(visitor, {
      openAgain: async () => {
        const visit = await refetch({ cancelRefetch: false });

        return Boolean(visit.data) && !visit.error;
      },
      opensOneItem: link.nodeId !== undefined,
      visitId,
    }),
    retry: () => void refetch(),
    tryPassword: (password) => {
      setAttempt({ count: attempt.count + 1, password });
    },
  };
}

/** Null when the link needs a password, which is not a failure. */
async function openLink(
  visitor: VisitorClient,
  options: { password?: string; signal: AbortSignal },
): Promise<OpenedLink | null> {
  try {
    return await visitor.open(options);
  } catch (error) {
    if (hasErrorCode(error, 'PASSWORD_REQUIRED')) {
      return null;
    }

    throw error;
  }
}

/** A bit less than what core allows. */
function getVisitMilliseconds(item: OpenedLink | null | undefined): number {
  return item?.expiresInSeconds
    ? item.expiresInSeconds * 0.9 * 1000
    : CHECK_MILLISECONDS;
}
