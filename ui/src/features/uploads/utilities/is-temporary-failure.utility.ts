import { FilegroveApiError } from '../../../api/errors/filegrove-api.error.js';

/** Failures that can pass by themselves. */
export function isTemporaryFailure(error: unknown): boolean {
  return (
    error instanceof FilegroveApiError &&
    (error.code === 'NETWORK_FAILED' ||
      // Also when the URL of a part has expired. The next try gets a new one.
      error.code === 'STORAGE_FAILED' ||
      (error.status ?? 0) >= 500)
  );
}
