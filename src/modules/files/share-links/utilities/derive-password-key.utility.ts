import { scrypt } from 'node:crypto';

const KEY_LENGTH_BYTES = 32;

// One of the settings OWASP recommends for scrypt. It needs 16 MB per call.
const SCRYPT_OPTIONS = { cost: 2 ** 14, blockSize: 8, parallelization: 5 };

/** Slow on purpose, so a stolen database does not reveal passwords. */
export function derivePasswordKey(
  password: string,
  salt: Buffer,
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, KEY_LENGTH_BYTES, SCRYPT_OPTIONS, (error, key) => {
      if (error) {
        reject(error);
      } else {
        resolve(key);
      }
    });
  });
}
