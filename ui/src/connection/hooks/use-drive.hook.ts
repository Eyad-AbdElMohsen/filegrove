import type { DriveClient } from '@filegrove/sdk';
import { useConnection } from './use-connection.hook.js';

/**
 * The drive of the user who is signed in, for your own components inside
 * `FilegroveProvider`. It is a new one when someone else signs in.
 */
export function useDrive(): DriveClient {
  return useConnection().drive;
}
