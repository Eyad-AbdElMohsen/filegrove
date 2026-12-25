import type { components } from '../generated/filegrove-api.type.js';

/** What went wrong. The first group comes from Filegrove itself. */
export type FailureCode =
  | components['schemas']['ErrorDto']['code']
  /** The upload stopped because the file on the disk changed. */
  | 'FILE_CHANGED'
  /** The route in your backend refused a request without `X-Filegrove: 1`. */
  | 'HEADER_MISSING'
  | 'NETWORK_FAILED'
  /** Nobody is signed in to your app. */
  | 'NOT_SIGNED_IN'
  /** Your backend has no Filegrove route at this address. */
  | 'ROUTE_NOT_FOUND'
  /** The storage refused the bytes. */
  | 'STORAGE_FAILED'
  | 'TIMEOUT'
  /** Your backend could not get a token. */
  | 'TOKEN_FAILED'
  | 'UNKNOWN'
  /** Someone else signed in to your app. */
  | 'USER_CHANGED'
  | 'ZIP_FAILED';
