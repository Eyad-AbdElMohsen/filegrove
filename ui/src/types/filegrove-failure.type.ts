/** What went wrong, without tokens, addresses or names of files. */
export interface FilegroveFailure {
  /** An error code of core, or `NETWORK_FAILED` or `TOKEN_FAILED`. */
  code: string;

  /** Null when core did not answer. */
  status: number | null;
}
