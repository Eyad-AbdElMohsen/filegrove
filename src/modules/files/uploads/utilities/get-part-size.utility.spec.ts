import { describe, expect, it } from 'vitest';
import { getPartSize } from './get-part-size.utility.js';

describe('getPartSize', () => {
  it.each([
    [25, 1, 10],
    [25, 3, 5],
    [20, 2, 10],
    [0, 1, 0],
  ])('of a %i byte file, part %i has %i bytes', (sizeBytes, part, expected) => {
    expect(getPartSize({ sizeBytes, partSizeBytes: 10 }, part)).toBe(expected);
  });
});
