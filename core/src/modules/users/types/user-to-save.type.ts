export interface UserToSave {
  externalId: string;
  name: string;
  /** Without it, the limit stays, or a new user gets the default. */
  storageLimitBytes?: number;
}
