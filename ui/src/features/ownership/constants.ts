import type { OfferDirection } from './types.js';

/** They start like the keys of items, so every change loads them again too. */
export const OWNERSHIP_QUERY_KEYS = {
  offers: (direction: OfferDirection) => ['nodes', 'offers', direction],
} as const;
