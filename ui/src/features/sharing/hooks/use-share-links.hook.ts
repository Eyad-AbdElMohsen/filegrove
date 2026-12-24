import { useInfiniteQuery } from '@tanstack/react-query';
import type { UseInfiniteQueryResult } from '@tanstack/react-query';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { getData } from '../../../api/utilities/get-data.utility.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import { SHARING_QUERY_KEYS } from '../constants/sharing-query-keys.constant.js';

/** Loads the links of an item that work without an account. */
export function useShareLinks(
  nodeId: string,
): UseInfiniteQueryResult<Schemas['ShareLinkResponseDto'][]> {
  const { api } = useFilegrove();

  return useInfiniteQuery({
    queryKey: SHARING_QUERY_KEYS.shareLinks(nodeId),
    queryFn: async ({ pageParam, signal }) =>
      getData(
        await api.GET('/v1/nodes/{nodeId}/share-links', {
          params: { path: { nodeId }, query: { cursor: pageParam } },
          signal,
        }),
      ),
    // Whoever has a token can open the item, so nothing keeps it for later.
    gcTime: 0,
    initialPageParam: undefined as string | undefined,
    getNextPageParam: ({ nextCursor }) => nextCursor ?? undefined,
    select: ({ pages }) => pages.flatMap(({ items }) => items),
  });
}
