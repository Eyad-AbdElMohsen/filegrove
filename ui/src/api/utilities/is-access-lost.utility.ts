import { FilegroveApiError } from '../errors/filegrove-api.error.js';

/** True when the user may not see the drive any more, not even old data. */
export function isAccessLost(error: Error | null): boolean {
  return (
    error instanceof FilegroveApiError &&
    (error.code === 'INVALID_USER_TOKEN' || error.code === 'USER_SUSPENDED')
  );
}
