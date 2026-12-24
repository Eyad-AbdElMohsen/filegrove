import { describe, expect, it } from 'vitest';
import { getNodeColumns } from './get-node-columns.utility.js';

describe('getNodeColumns', () => {
  it.each([
    [400, ['name']],
    [700, ['name', 'updatedAt', 'size']],
    [1200, ['name', 'owner', 'updatedAt', 'size']],
  ])('fits a table of %i pixels', (width, columns) => {
    expect(getNodeColumns(width)).toEqual(columns);
  });
});
