import type { ShareLink } from '@filegrove/sdk';
import { useInfiniteQuery } from '@tanstack/react-query';
import type { UseInfiniteQueryResult } from '@tanstack/react-query';
import { useDrive } from '../../../connection/hooks/use-drive.hook.js';
import { SHARING_QUERY_KEYS } from '../constants/sharing-query-keys.constant.js';

/** Loads the links of an item that work without an account. */
export function useShareLinks(
  nodeId: string,
): UseInfiniteQueryResult<ShareLink[]> {
  const drive = useDrive();

  return useInfiniteQuery({
    queryKey: SHARING_QUERY_KEYS.shareLinks(nodeId),
    queryFn: ({ pageParam, signal }) =>
      drive.links.list(nodeId, { cursor: pageParam, signal }),
    // Whoever has a token can open the item, so nothing keeps it for later.
    gcTime: 0,
    initialPageParam: undefined as string | undefined,
    getNextPageParam: ({ nextCursor }) => nextCursor ?? undefined,
    select: ({ pages }) => pages.flatMap(({ items }) => items),
  });
}
