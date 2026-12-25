import path from 'node:path';

/** The Docker image has the page here. It is built from `ui`. */
export const SHARED_PAGE_FOLDER = path.join(
  import.meta.dirname,
  '../../../../shared-page',
);

/** Asks each time whether the page is new, because its scripts change names. */
export const CHECK_FIRST = 'no-cache';

/** The names of the scripts and styles change with their content. */
export const KEEP_FOREVER = 'public, max-age=31536000, immutable';
