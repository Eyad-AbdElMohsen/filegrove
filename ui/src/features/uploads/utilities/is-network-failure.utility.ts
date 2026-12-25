import { FilegroveError } from '@filegrove/sdk';

/** Such an upload can go on by itself when the network is back. */
export function isNetworkFailure(error: Error | null): boolean {
  return (
    error instanceof FilegroveError &&
    (error.code === 'NETWORK_FAILED' || error.code === 'TIMEOUT')
  );
}
