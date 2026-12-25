import { describe, expect, it } from 'vitest';
import { countInArabic } from './count-in-arabic.utility.js';

describe('countInArabic', () => {
  it.each([
    [0, /^\S+ other$/],
    [1, /^one$/],
    [2, /^two$/],
    [3, /^\S+ few$/],
    [11, /^\S+ many$/],
    [100, /^\S+ other$/],
  ])('counts %i', (count, text) => {
    expect(
      countInArabic(count, {
        one: 'one',
        two: 'two',
        few: 'few',
        many: 'many',
        other: 'other',
      }),
    ).toMatch(text);
  });
});
