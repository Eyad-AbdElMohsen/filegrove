import { describe, expect, it } from 'vitest';
import { ARABIC } from './arabic.constant.js';
import { ENGLISH } from './english.constant.js';

// The compiler checks the keys. This finds texts that nobody translated.
describe('Arabic', () => {
  it.each(Object.entries(ARABIC))('translates %s', (key, message) => {
    const text =
      typeof message === 'string'
        ? message
        : (message as (...values: string[]) => string)('');

    expect(text).toMatch(/\p{Script=Arabic}/u);
    expect(message).not.toBe(ENGLISH[key as keyof typeof ENGLISH]);
  });
});
