import type { UserStatus } from '../enums/user-status.enum.js';

/** What is left out stays as it is. */
export interface UserChanges {
  name?: string;
  status?: UserStatus;
  storageLimitBytes?: number;
}
