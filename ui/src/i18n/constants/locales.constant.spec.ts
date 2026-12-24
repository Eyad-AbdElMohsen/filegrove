import { describe, expect, it } from 'vitest';
import { MESSAGES } from './locales.constant.js';

/** Reads all texts, also from groups and from functions with values. */
function listTexts(messages: object): string[] {
  return Object.values(messages).flatMap((message: unknown) => {
    if (typeof message === 'function') {
      return [(message as (...values: unknown[]) => string)(3, 3)];
    }

    return typeof message === 'string'
      ? [message]
      : listTexts(message as object);
  });
}

// The compiler checks the keys. This finds texts that nobody translated.
describe('Arabic', () => {
  it.each(listTexts(MESSAGES.ar))('is translated: %s', (text) => {
    expect(text).toMatch(/\p{Script=Arabic}/u);
  });
});
