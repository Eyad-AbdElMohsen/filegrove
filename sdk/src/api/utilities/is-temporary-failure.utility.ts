import { FilegroveError } from '../errors/filegrove.error.js';
import type { FailureCode } from '../types/failure-code.type.js';

const TEMPORARY_CODES: FailureCode[] = [
  'NETWORK_FAILED',
  // Also when the URL of a part has expired. The next try gets a new one.
  'STORAGE_FAILED',
  'TIMEOUT',
];

/** Failures that can pass by themselves. */
export function isTemporaryFailure(error: unknown): boolean {
  return (
    error instanceof FilegroveError &&
    (TEMPORARY_CODES.includes(error.code) || (error.status ?? 0) >= 500)
  );
}
