export const DOWNLOAD_URL_LIFETIME_SECONDS = 60 * 60;

export const ZIP_LIFETIME_HOURS = 24;

/** Files and folders together. */
export const MAX_ITEMS_PER_ZIP = 5000;

export const MAX_PENDING_ZIPS_PER_USER = 3;

export const ZIP_QUEUE = 'zip';

export const ZIP_JOB = 'build-zip';

export const ZIP_ATTEMPTS = 3;

export const ZIP_RETRY_DELAY_MILLISECONDS = 5000;

export const TEXT_MIME_TYPE = 'text/plain';

/**
 * Without a charset, browsers read text as an old Western one, and Arabic comes
 * out broken.
 */
export const TEXT_PREVIEW_CONTENT_TYPE = 'text/plain; charset=utf-8';

/**
 * Types a browser shows in a viewer of its own. HTML and SVG run their scripts
 * as a page of the storage domain, so they are always saved instead.
 */
export const PREVIEWABLE_MIME_TYPES = [
  'application/pdf',
  'audio/*',
  'image/avif',
  'image/bmp',
  'image/gif',
  'image/jpeg',
  'image/png',
  'image/webp',
  TEXT_MIME_TYPE,
  'video/*',
];
