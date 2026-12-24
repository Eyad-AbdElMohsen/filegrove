import { FilegroveApiError } from '../../api/errors/filegrove-api.error.js';
import type { FilegroveFailure } from '../../types/filegrove-failure.type.js';

/** Keeps only what is safe to show in the logs of an app. */
export function describeFailure(error: Error): FilegroveFailure {
  return error instanceof FilegroveApiError
    ? { code: error.code, status: error.status }
    : { code: 'UNKNOWN', status: null };
}
