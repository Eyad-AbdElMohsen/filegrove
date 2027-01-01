import { describe, expect, it } from 'vitest';
import { ARABIC } from '../../messages/arabic.js';
import { isAllowedName } from './is-allowed-name.js';

describe('isAllowedName', () => {
  it.each(['plan.pdf', '.env', '...', `${ARABIC.myFiles} 2026`])(
    'allows %s',
    (name) => {
      expect(isAllowedName(name)).toBe(true);
    },
  );

  it.each(['a/b', 'a\\b', '.', '..'])('refuses %s', (name) => {
    expect(isAllowedName(name)).toBe(false);
  });
});
