import { FilegroveApiError } from '../errors/filegrove-api.error.js';
import type { Schemas } from '../types/api-client.type.js';

const CODE_PATTERN = /^[A-Z_]{1,64}$/;

/** A proxy in front of core can answer with something else than its errors. */
export async function readApiError(
  response: Response,
): Promise<FilegroveApiError> {
  const body: unknown = await response.json().catch(() => null);

  if (!isErrorResponse(body)) {
    return new FilegroveApiError('UNKNOWN', response.status);
  }

  const { code, details } = body.error;

  return new FilegroveApiError(code, response.status, details);
}

function isErrorResponse(body: unknown): body is Schemas['ErrorResponseDto'] {
  return (
    typeof body === 'object' &&
    body !== null &&
    'error' in body &&
    typeof body.error === 'object' &&
    body.error !== null &&
    'code' in body.error &&
    typeof body.error.code === 'string' &&
    // Codes reach the logs of the app, so nothing else may pass.
    CODE_PATTERN.test(body.error.code)
  );
}
