import type { DriveClientOptions } from '@filegrove/sdk';

/** How to reach the Filegrove route in the backend of the app. */
export type ConnectionOptions = Pick<
  DriveClientOptions,
  'credentials' | 'endpoint' | 'headers'
>;
