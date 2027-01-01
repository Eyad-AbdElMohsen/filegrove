import type { Invitation } from '@filegrove/sdk';
import type { UseInfiniteQueryResult } from '@tanstack/react-query';
import type { OfferDirection } from '../types.js';
import { useOffers } from './use-offers.js';

type ShownOffers = {
  /** Only when it may hide offers. */
  error: Error | null;

  /** Also when they are on a later page. */
  hasOffers: boolean;
  list: UseInfiniteQueryResult<Invitation[]>;
  offers: Invitation[];
};

/** The offers for the screen, and whether a failure hides some of them. */
export function useShownOffers(direction: OfferDirection): ShownOffers {
  const list = useOffers(direction);
  const offers = list.data ?? [];

  return {
    // The list of items already explains a refresh that fails.
    error: offers.length > 0 || !list.data ? list.error : null,
    hasOffers: offers.length > 0 || list.hasNextPage,
    list,
    offers,
  };
}
