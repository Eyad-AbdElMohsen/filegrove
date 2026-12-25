/**
 * The browser learns only that something failed, so the reason must be in the
 * log of the backend. The error has no key and no token.
 */
export function logFailure(error: unknown): void {
  // eslint-disable-next-line no-console -- the only log that every app has
  console.error('Filegrove:', error);
}
