import { FilegroveError } from '../errors/filegrove.error.js';
import type { FailureCode } from '../types/failure-code.type.js';

export function hasCode(error: unknown, ...codes: FailureCode[]): boolean {
  return error instanceof FilegroveError && codes.includes(error.code);
}
