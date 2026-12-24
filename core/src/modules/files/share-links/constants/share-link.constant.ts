export const PASSWORD_MIN_LENGTH = 4;

export const PASSWORD_MAX_LENGTH = 128;

export const VISITOR_TOKEN_ALGORITHM = 'HS256';

export const VISITOR_TOKEN_LIFETIME_SECONDS = 60 * 60;

/** Slows down guessing passwords. Counted per IP address. */
export const OPEN_ATTEMPTS_PER_MINUTE = 20;
