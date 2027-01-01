import type { KindFilter, SortField } from '../../shared/types.js';

/** Null is the order of core, which needs no more than the first page. */
export type Sort = {
  direction: 'ascending' | 'descending';
  field: SortField;
} | null;

/** Which items a place shows, and in which order. */
export type Arrangement = {
  filter: KindFilter;
  setFilter: (filter: KindFilter) => void;
  setSort: (sort: Sort) => void;
  sort: Sort;
};
