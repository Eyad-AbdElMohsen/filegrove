import type { NodeView } from '@filegrove/sdk';
import type { UseInfiniteQueryResult } from '@tanstack/react-query';
import { useEffect, useMemo } from 'react';
import { useLocale } from 'react-aria-components';
import type { Arrangement } from '../types.js';
import { filterNodes } from '../utils/filter-nodes.js';
import { sortNodes } from '../utils/sort-nodes.js';

/**
 * The items of a list in the order of the user, and only the type they want.
 * Core cannot do that, so it takes the whole list.
 */
export function useArrangedNodes(
  list: UseInfiniteQueryResult<NodeView[]>,
  { filter, sort }: Pick<Arrangement, 'filter' | 'sort'>,
): NodeView[] | undefined {
  const { locale } = useLocale();
  const { data, error, fetchNextPage, hasNextPage, isFetching } = list;
  const needsNextPage =
    (sort !== null || filter !== 'all') && hasNextPage && !isFetching && !error;

  // Core has more items, which could belong before the ones that are here.
  useEffect(() => {
    if (needsNextPage) {
      void fetchNextPage();
    }
  }, [fetchNextPage, needsNextPage]);

  // A long list takes a while to sort, and every click renders this again.
  return useMemo(
    () => data && sortNodes(filterNodes(data, filter), sort, locale),
    [data, filter, locale, sort],
  );
}
