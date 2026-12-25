export const REQUEST_TIMEOUT_MILLISECONDS = 30_000;

/** Completing a large upload and giving a whole drive away take a while. */
export const LONG_REQUEST_TIMEOUT_MILLISECONDS = 300_000;

/** The waits before a request is sent again. */
export const RETRY_DELAYS_MILLISECONDS = [500, 1500];

/** Core saves and looks up no more than this in one request. */
export const MAX_ITEMS_PER_REQUEST = 100;
