import { useState } from 'react';
import { useKeptChoice } from '../../../shared/hooks/use-kept-choice.js';
import type { FilegroveLocation, KindFilter } from '../../../shared/types.js';
import type { Arrangement } from '../types.js';
import { parseSort } from '../utils/parse-sort.js';

/**
 * What the user chose for an open place. The browser keeps one order for each
 * section. The filter ends with the place, so nothing seems to be missing later.
 */
export function useArrangement({
  search,
  section,
}: FilegroveLocation): Arrangement {
  const [sort, setSort] = useKeptChoice(
    `sort-${search ? 'search' : section}`,
    parseSort,
  );
  const [filter, setFilter] = useState<KindFilter>('all');

  return { filter, setFilter, setSort, sort };
}
