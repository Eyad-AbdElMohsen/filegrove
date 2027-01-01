import { FilegroveError } from '@filegrove/sdk';

/** Whether core or the SDK has failed for this reason. */
export function hasErrorCode(
  error: unknown,
  code: FilegroveError['code'],
): boolean {
  return error instanceof FilegroveError && error.code === code;
}
