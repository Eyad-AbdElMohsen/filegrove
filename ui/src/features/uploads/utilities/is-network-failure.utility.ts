import { FilegroveApiError } from '../../../api/errors/filegrove-api.error.js';

/** Such an upload can go on by itself when the network is back. */
export function isNetworkFailure(error: Error | null): boolean {
  return error instanceof FilegroveApiError && error.code === 'NETWORK_FAILED';
}
