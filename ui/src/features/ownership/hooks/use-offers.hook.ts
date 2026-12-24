import { useInfiniteQuery } from '@tanstack/react-query';
import type { UseInfiniteQueryResult } from '@tanstack/react-query';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { getData } from '../../../api/utilities/get-data.utility.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import { OWNERSHIP_QUERY_KEYS } from '../constants/ownership-query-keys.constant.js';
import type { OfferDirection } from '../types/offer-direction.type.js';

/** Loads the offers that still wait for an answer. */
export function useOffers(
  direction: OfferDirection,
): UseInfiniteQueryResult<Schemas['InvitationResponseDto'][]> {
  const { api } = useFilegrove();

  return useInfiniteQuery({
    queryKey: OWNERSHIP_QUERY_KEYS.offers(direction),
    queryFn: async ({ pageParam, signal }) =>
      getData(
        await api.GET('/v1/ownership-invitations', {
          params: { query: { cursor: pageParam, direction } },
          signal,
        }),
      ),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: ({ nextCursor }) => nextCursor ?? undefined,
    select: ({ pages }) => pages.flatMap(({ items }) => items),
  });
}
