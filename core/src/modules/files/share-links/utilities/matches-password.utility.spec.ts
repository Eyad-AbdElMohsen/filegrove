import { describe, expect, it } from 'vitest';
import { hashPassword } from './hash-password.utility.js';
import { matchesPassword } from './matches-password.utility.js';

describe('matchesPassword', () => {
  it('accepts only the password that was hashed', async () => {
    const passwordHash = await hashPassword('correct');

    expect(await matchesPassword('correct', passwordHash)).toBe(true);
    expect(await matchesPassword('Correct', passwordHash)).toBe(false);
  });

  it('gives the same password a different hash each time', async () => {
    expect(await hashPassword('same')).not.toBe(await hashPassword('same'));
  });
});
