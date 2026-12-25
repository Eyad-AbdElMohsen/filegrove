import { FilegroveError } from '../errors/filegrove.error.js';
import type { FailureCode } from '../types/failure-code.type.js';

const CODE_PATTERN = /^[A-Z_]{1,64}$/;

/**
 * Reads `{ error: { code, message?, details? } }`. Returns null for any other
 * answer, such as the page of a proxy.
 */
export async function readError(
  response: Response,
): Promise<FilegroveError | null> {
  const body: unknown = await response.json().catch(() => null);
  const error = getField(body, 'error');
  const code = getField(error, 'code');

  // Codes reach the logs of the app, so nothing else may pass.
  if (typeof code !== 'string' || !CODE_PATTERN.test(code)) {
    return null;
  }

  const message = getField(error, 'message');
  const details = getField(error, 'details');

  return new FilegroveError(code as FailureCode, {
    status: response.status,
    message: typeof message === 'string' ? message : undefined,
    details: Array.isArray(details)
      ? details.filter((detail) => typeof detail === 'string')
      : [],
  });
}

function getField(value: unknown, name: string): unknown {
  return typeof value === 'object' && value !== null
    ? (value as Record<string, unknown>)[name]
    : undefined;
}
