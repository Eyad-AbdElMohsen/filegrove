export interface CachedToken {
  token: string;
  /** In milliseconds, like `Date.now()`. */
  expiresAt: number;
}

export interface TokenUser {
  id: string;
  /** Left out for a user who exists. */
  name: string | undefined;
}
