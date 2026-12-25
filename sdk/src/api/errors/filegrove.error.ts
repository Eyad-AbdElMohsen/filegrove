import type { FailureCode } from '../types/failure-code.type.js';
import type { FailureOptions } from '../types/failure-options.type.js';

/** Every failure, except when you cancel. Act on its `code`. */
export class FilegroveError extends Error {
  override readonly name = 'FilegroveError';

  readonly code: FailureCode;

  /** The HTTP status. Null when there was no answer. */
  readonly status: number | null;

  /** More about the failure, such as the fields that are wrong. */
  readonly details: readonly string[];

  constructor(
    code: FailureCode,
    { status = null, details = [], message, cause }: FailureOptions = {},
  ) {
    super(message ? `${code}: ${message}` : code, { cause });
    this.code = code;
    this.status = status;
    this.details = details;
  }
}
