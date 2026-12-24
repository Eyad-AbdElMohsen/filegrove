import { useInfiniteQuery } from '@tanstack/react-query';
import type { UseInfiniteQueryResult } from '@tanstack/react-query';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { getData } from '../../../api/utilities/get-data.utility.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import { SHARING_QUERY_KEYS } from '../constants/sharing-query-keys.constant.js';

/** Loads everyone who can open an item, also through a folder above. */
export function useMembers(
  nodeId: string,
): UseInfiniteQueryResult<Schemas['MemberResponseDto'][]> {
  const { api } = useFilegrove();

  return useInfiniteQuery({
    queryKey: SHARING_QUERY_KEYS.members(nodeId),
    queryFn: async ({ pageParam, signal }) =>
      getData(
        await api.GET('/v1/nodes/{nodeId}/grants', {
          params: { path: { nodeId }, query: { cursor: pageParam } },
          signal,
        }),
      ),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: ({ nextCursor }) => nextCursor ?? undefined,
    select: ({ pages }) => pages.flatMap(({ items }) => items),
  });
}
