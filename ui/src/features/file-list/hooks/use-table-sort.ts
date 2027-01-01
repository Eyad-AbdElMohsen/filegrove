import type { SortDescriptor } from 'react-aria-components';
import { parseSort } from '../../arranging/index.js';
import type { Arrangement } from '../../arranging/index.js';

type TableSort = {
  onSortChange: (descriptor: SortDescriptor) => void;
  sortDescriptor: SortDescriptor | undefined;
};

/** Lets the headers of the table sort, in the words of React Aria. */
export function useTableSort({
  setSort,
  sort,
}: Pick<Arrangement, 'setSort' | 'sort'>): TableSort {
  return {
    onSortChange: ({ column, direction }) => {
      setSort(parseSort({ direction, field: column }));
    },
    sortDescriptor: sort
      ? { column: sort.field, direction: sort.direction }
      : undefined,
  };
}
