export interface CachedToken {
  token: string;
  /** In milliseconds, like `Date.now()`. */
  expiresAt: number;
}
