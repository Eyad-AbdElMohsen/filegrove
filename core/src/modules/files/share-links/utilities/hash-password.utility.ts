import { randomBytes } from 'node:crypto';
import { derivePasswordKey } from './derive-password-key.utility.js';

const SALT_LENGTH_BYTES = 16;

/** Returns the salt and the hash, separated by a dot. */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(SALT_LENGTH_BYTES);
  const key = await derivePasswordKey(password, salt);

  return `${salt.toString('base64url')}.${key.toString('base64url')}`;
}
