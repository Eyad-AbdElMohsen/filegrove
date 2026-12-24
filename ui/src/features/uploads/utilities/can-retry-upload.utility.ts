import { FilegroveApiError } from '../../../api/errors/filegrove-api.error.js';
import type { FailureCode } from '../../../api/types/api-client.type.js';

/** About the file itself, so trying again cannot help. */
const FINAL_CODES: FailureCode[] = [
  'CHANGED_MEANWHILE',
  'FILE_CHANGED',
  'FILE_TOO_LARGE',
  'FILE_TYPE_NOT_ALLOWED',
  'VALIDATION_FAILED',
];

export function canRetryUpload(error: Error | null): boolean {
  return !(
    error instanceof FilegroveApiError && FINAL_CODES.includes(error.code)
  );
}
