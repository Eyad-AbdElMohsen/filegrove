import type { FailureCode } from '@filegrove/sdk';

/** What went wrong, without tokens, addresses or names of files. */
export interface FilegroveFailure {
  code: FailureCode;

  /** Null when there was no answer. */
  status: number | null;
}
