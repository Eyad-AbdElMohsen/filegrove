import { FilegroveError } from '@filegrove/sdk';
import type { FilegroveFailure } from '../../types/filegrove-failure.type.js';

/** Keeps only what is safe to show in the logs of an app. */
export function describeFailure(error: Error): FilegroveFailure {
  return error instanceof FilegroveError
    ? { code: error.code, status: error.status }
    : { code: 'UNKNOWN', status: null };
}
