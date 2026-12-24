import { describe, expect, it } from 'vitest';
import { matchesMimeType } from './matches-mime-type.utility.js';

describe('matchesMimeType', () => {
  it.each([
    ['image/png', 'image/png', true],
    ['IMAGE/PNG', 'image/png', true],
    ['image/png', 'image/*', true],
    ['image/jpeg', 'image/png', false],
    ['imagery/png', 'image/*', false],
    ['application/pdf', 'image/*', false],
  ])('%s fits %s: %s', (mimeType, pattern, expected) => {
    expect(matchesMimeType(mimeType, pattern)).toBe(expected);
  });
});
