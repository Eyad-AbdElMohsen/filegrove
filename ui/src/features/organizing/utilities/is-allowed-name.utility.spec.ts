import { describe, expect, it } from 'vitest';
import { ARABIC } from '../../../i18n/constants/arabic.constant.js';
import { isAllowedName } from './is-allowed-name.utility.js';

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
