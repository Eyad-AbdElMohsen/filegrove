import type { Invitation } from '@filegrove/sdk';
import { useInfiniteQuery } from '@tanstack/react-query';
import type { UseInfiniteQueryResult } from '@tanstack/react-query';
import { useDrive } from '../../../connection/hooks/use-drive.hook.js';
import { OWNERSHIP_QUERY_KEYS } from '../constants/ownership-query-keys.constant.js';
import type { OfferDirection } from '../types/offer-direction.type.js';

/** Loads the offers that still wait for an answer. */
export function useOffers(
  direction: OfferDirection,
): UseInfiniteQueryResult<Invitation[]> {
  const drive = useDrive();

  return useInfiniteQuery({
    queryKey: OWNERSHIP_QUERY_KEYS.offers(direction),
    queryFn: ({ pageParam, signal }) =>
      drive.invitations.list({ cursor: pageParam, direction, signal }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: ({ nextCursor }) => nextCursor ?? undefined,
    select: ({ pages }) => pages.flatMap(({ items }) => items),
  });
}
