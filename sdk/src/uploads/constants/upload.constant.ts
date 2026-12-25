/** Core signs no more parts than this in one request. */
export const MAX_SIGNED_PARTS_PER_REQUEST = 100;

/** A connection can be dead without any error. */
export const MAX_SILENCE_MILLISECONDS = 60_000;

/** Where nothing tells how much is sent, a slow connection gets this long. */
export const PART_TIMEOUT_MILLISECONDS = 1_800_000;

/** The waits before a part is sent again. */
export const PART_RETRY_DELAYS_MILLISECONDS = [1000, 3000, 10_000];
