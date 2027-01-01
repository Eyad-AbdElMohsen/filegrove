import { SORT_FIELDS } from '../constants.js';
import type { Sort } from '../types.js';

/** Reads an order that the browser has kept. Null for anything else. */
export function parseSort(kept: unknown): Sort {
  if (typeof kept !== 'object' || kept === null || !('field' in kept)) {
    return null;
  }

  const field = SORT_FIELDS.find((name) => name === kept.field);
  const isDescending = 'direction' in kept && kept.direction === 'descending';

  return field
    ? { direction: isDescending ? 'descending' : 'ascending', field }
    : null;
}
