import { describe, expect, it } from 'vitest';
import { countInArabic } from './count-in-arabic.utility.js';

describe('countInArabic', () => {
  it.each([
    [0, /^\S+ ملف$/],
    [1, /^ملف واحد$/],
    [2, /^ملفان$/],
    [3, /^\S+ ملفات$/],
    [11, /^\S+ ملفًا$/],
    [100, /^\S+ ملف$/],
  ])('counts %i', (count, text) => {
    expect(
      countInArabic(count, {
        one: 'ملف واحد',
        two: 'ملفان',
        few: 'ملفات',
        many: 'ملفًا',
        other: 'ملف',
      }),
    ).toMatch(text);
  });
});
