import { FilegroveError, VisitorClient } from '@filegrove/sdk';
import type { OpenedLink } from '@filegrove/sdk';
import { useQuery } from '@tanstack/react-query';
import { useId, useState } from 'react';
import type { SharedItemReader } from '../types/shared-item-reader.type.js';
import type { SharedLink } from '@filegrove/sdk';

/** How often a page that stays open asks if its link still works. */
const CHECK_MILLISECONDS = 5 * 60 * 1000;

/** Opens a link, and again shortly before core would end the visit. */
export function useSharedItem(
  apiUrl: string,
  link: SharedLink,
): {
  error: Error | null;
  isPending: boolean;
  /** Undefined until core has answered. */
  item: OpenedLink | undefined;
  needsPassword: boolean;
  reader: SharedItemReader;
  retry: () => void;
  tryPassword: (password: string) => void;
} {
  const visitId = useId();
  const [visitor] = useState(() => new VisitorClient({ apiUrl, link }));
  const [attempt, setAttempt] = useState<{ count: number; password?: string }>({
    count: 0,
  });

  const { data, error, isFetching, refetch } = useQuery({
    // The link and the password stay out of the key.
    queryKey: ['shared-item', visitId, attempt.count],
    // Null when the link needs a password, which is not a failure.
    queryFn: ({ signal }) =>
      visitor
        .open({ password: attempt.password, signal })
        .catch((error: unknown) => {
          if (hasCode(error, 'PASSWORD_REQUIRED')) {
            return null;
          }

          throw error;
        }),
    gcTime: 0,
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
        !(link.nodeId !== undefined && hasCode(error, 'NODE_NOT_FOUND'))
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
      getUrl: async (fileId, disposition, signal) => {
        const { url } = await read(() =>
          visitor.getUrl(fileId, { disposition, signal }),
        );

        return url;
      },
      listFolder: (folderId, cursor, signal) =>
        read(() => visitor.listFolder(folderId, { cursor, signal })),
    },
    retry: () => void refetch(),
    tryPassword: (password) => {
      setAttempt({ count: attempt.count + 1, password });
    },
  };
}

/** A bit less than what core allows. */
function getVisitMilliseconds(item: OpenedLink | null | undefined): number {
  return item?.expiresInSeconds
    ? item.expiresInSeconds * 0.9 * 1000
    : CHECK_MILLISECONDS;
}

function hasCode(error: unknown, code: FilegroveError['code']): boolean {
  return error instanceof FilegroveError && error.code === code;
}
