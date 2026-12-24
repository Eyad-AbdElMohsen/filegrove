import type { FailureCode } from '../types/api-client.type.js';

/** The only error that requests throw, except when they are cancelled. */
export class FilegroveApiError extends Error {
  override readonly name = 'FilegroveApiError';

  constructor(
    readonly code: FailureCode,
    /** Null when core did not answer. */
    readonly status: number | null = null,
    readonly details: readonly string[] = [],
    options?: ErrorOptions,
  ) {
    super(code, options);
  }
}
