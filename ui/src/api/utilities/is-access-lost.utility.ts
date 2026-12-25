import { FilegroveError } from '@filegrove/sdk';
import type { FailureCode } from '@filegrove/sdk';

const ACCESS_LOST_CODES: FailureCode[] = [
  'INVALID_USER_TOKEN',
  'NODE_NOT_FOUND',
  'NOT_SIGNED_IN',
  'SHARE_LINK_NOT_FOUND',
  'USER_SUSPENDED',
];

/** True when the user may not see something any more, not even old data. */
export function isAccessLost(error: Error | null): boolean {
  return (
    error instanceof FilegroveError && ACCESS_LOST_CODES.includes(error.code)
  );
}
