import { describe, expect, it } from 'vitest';
import { getNodeColumns } from './get-node-columns.utility.js';

describe('getNodeColumns', () => {
  it.each([
    [25, ['name']],
    [44, ['name', 'updatedAt', 'size']],
    [75, ['name', 'owner', 'updatedAt', 'size']],
  ])('fits a table of %i rem', (width, columns) => {
    expect(getNodeColumns(width)).toEqual(columns);
  });
});
