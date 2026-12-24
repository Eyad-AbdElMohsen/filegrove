import { describe, expect, it } from 'vitest';
import { isAllowedName } from './is-allowed-name.utility.js';

describe('isAllowedName', () => {
  it.each(['plan.pdf', '.env', '...', 'تقرير 2026'])('allows %s', (name) => {
    expect(isAllowedName(name)).toBe(true);
  });

  it.each(['a/b', 'a\\b', '.', '..'])('refuses %s', (name) => {
    expect(isAllowedName(name)).toBe(false);
  });
});
