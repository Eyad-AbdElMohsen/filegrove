import { FilegroveApiError } from '../errors/filegrove-api.error.js';

const MAX_RETRIES = 2;

/** Only failures that can pass by themselves are worth another try. */
export function shouldRetry(retryCount: number, error: Error): boolean {
  if (retryCount >= MAX_RETRIES || !(error instanceof FilegroveApiError)) {
    return false;
  }

  return error.code === 'NETWORK_FAILED' || (error.status ?? 0) >= 500;
}
