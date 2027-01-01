import { describe, expect, it } from 'vitest';
import { getMenuPlacement } from './get-menu-placement.js';

describe('getMenuPlacement', () => {
  it.each([
    ['opens to the right', false, 500, 1000, 'bottom left'],
    ['opens to the left at the right edge', false, 900, 1000, 'bottom right'],
    ['opens to the left in Arabic', true, 500, 1000, 'bottom right'],
    ['opens to the right at the left edge', true, 100, 1000, 'bottom left'],
    [
      'takes the larger side of a narrow window',
      false,
      100,
      300,
      'bottom left',
    ],
  ])('%s', (_, isRightToLeft, pointX, windowWidth, expected) => {
    expect(
      getMenuPlacement({ isRightToLeft, menuWidth: 250, pointX, windowWidth }),
    ).toBe(expected);
  });
});
