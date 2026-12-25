import type { Member } from '@filegrove/sdk';
import { useInfiniteQuery } from '@tanstack/react-query';
import type { UseInfiniteQueryResult } from '@tanstack/react-query';
import { useDrive } from '../../../connection/hooks/use-drive.hook.js';
import { SHARING_QUERY_KEYS } from '../constants/sharing-query-keys.constant.js';

/** Loads everyone who can open an item, also through a folder above. */
export function useMembers(nodeId: string): UseInfiniteQueryResult<Member[]> {
  const drive = useDrive();

  return useInfiniteQuery({
    queryKey: SHARING_QUERY_KEYS.members(nodeId),
    queryFn: ({ pageParam, signal }) =>
      drive.nodes.listMembers(nodeId, { cursor: pageParam, signal }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: ({ nextCursor }) => nextCursor ?? undefined,
    select: ({ pages }) => pages.flatMap(({ items }) => items),
  });
}
