const MEBIBYTE = 1024 ** 2;

/** The most Amazon S3 can hold in 1,000 parts of 5 GiB. */
export const MAX_FILE_SIZE_BYTES = 1000 * 5 * 1024 ** 3;

/** Storage lists this many parts in one request. */
export const MAX_PARTS_PER_UPLOAD = 1000;

export const MAX_SIGNED_PARTS_PER_REQUEST = 100;

/** Large files get larger parts, in steps of 1 MiB. */
export const MIN_PART_SIZE_BYTES = 16 * MEBIBYTE;
export const PART_SIZE_STEP_BYTES = MEBIBYTE;

export const PART_URL_LIFETIME_SECONDS = 60 * 60;

export const UPLOAD_LIFETIME_DAYS = 7;

export const DEFAULT_MIME_TYPE = 'application/octet-stream';
