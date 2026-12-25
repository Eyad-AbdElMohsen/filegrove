import { FilegroveError } from '@filegrove/sdk';
import type { FailureCode } from '@filegrove/sdk';

/** About the file itself, so trying again cannot help. */
const FINAL_CODES: FailureCode[] = [
  'CHANGED_MEANWHILE',
  'FILE_CHANGED',
  'FILE_TOO_LARGE',
  'FILE_TYPE_NOT_ALLOWED',
  'VALIDATION_FAILED',
];

export function canRetryUpload(error: Error | null): boolean {
  return !(error instanceof FilegroveError && FINAL_CODES.includes(error.code));
}
