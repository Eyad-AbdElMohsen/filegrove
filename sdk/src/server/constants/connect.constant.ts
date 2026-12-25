/**
 * A page of another site can send a simple request with the cookies of the
 * user, but not one with this header, unless the app allows that site.
 */
export const REQUIRED_HEADER = 'x-filegrove';

/** Browsers get new sessions often, but nobody needs this many people. */
export const MAX_FOUND_USERS = 100;
