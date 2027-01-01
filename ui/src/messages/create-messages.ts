import { MESSAGES } from './locales.js';
import type { Locale, Messages } from './types.js';

/** Puts the texts of the app over ours. */
export function createMessages(
  locale: Locale,
  overrides: Partial<Messages> = {},
): Messages {
  // TypeScript lets an app pass undefined, which would remove our text.
  const texts = Object.entries(overrides).filter(
    ([, text]) => (text as unknown) !== undefined,
  );

  return { ...MESSAGES[locale], ...Object.fromEntries(texts) };
}
