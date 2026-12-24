import { timingSafeEqual } from 'node:crypto';
import { derivePasswordKey } from './derive-password-key.utility.js';

export async function matchesPassword(
  password: string,
  passwordHash: string,
): Promise<boolean> {
  const [salt = '', key = ''] = passwordHash.split('.');
  const expectedKey = Buffer.from(key, 'base64url');
  const actualKey = await derivePasswordKey(
    password,
    Buffer.from(salt, 'base64url'),
  );

  return timingSafeEqual(actualKey, expectedKey);
}
