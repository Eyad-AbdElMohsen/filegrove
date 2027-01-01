import { describe, expect, it } from 'vitest';
import { parseSort } from './parse-sort.js';

describe('parseSort', () => {
  it('reads an order that was kept', () => {
    const sort = { direction: 'descending', field: 'size' };

    expect(parseSort(sort)).toEqual(sort);
  });

  it.each([null, 'name', {}, { field: 'color' }])('ignores %j', (kept) => {
    expect(parseSort(kept)).toBeNull();
  });
});
