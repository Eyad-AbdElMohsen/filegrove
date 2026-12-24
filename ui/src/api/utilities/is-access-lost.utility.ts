import type { FailureCode } from '../types/api-client.type.js';
import { FilegroveApiError } from '../errors/filegrove-api.error.js';

const ACCESS_LOST_CODES: FailureCode[] = [
  'INVALID_USER_TOKEN',
  'NODE_NOT_FOUND',
  'SHARE_LINK_NOT_FOUND',
  'USER_SUSPENDED',
];

/** True when the user may not see something any more, not even old data. */
export function isAccessLost(error: Error | null): boolean {
  return (
    error instanceof FilegroveApiError && ACCESS_LOST_CODES.includes(error.code)
  );
}
