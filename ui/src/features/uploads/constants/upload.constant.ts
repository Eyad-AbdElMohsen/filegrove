export const MAX_UPLOADS_AT_ONCE = 3;

/** Core signs no more parts than this in one request. */
export const MAX_SIGNED_PARTS_PER_REQUEST = 100;

/** A connection can be dead without any error. */
export const MAX_SILENCE_MILLISECONDS = 60_000;

/** The waits before a request is sent again. */
export const RETRY_DELAYS_MILLISECONDS = [1000, 3000, 10_000];

/** With thousands of files, showing every change would block the page. */
export const SCREEN_UPDATE_MILLISECONDS = 100;
