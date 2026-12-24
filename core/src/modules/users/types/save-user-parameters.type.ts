export interface SaveUserParameters {
  externalId: string;
  name: string;
  /** Null keeps the current limit, or uses the default for a new user. */
  storageLimitBytes: number | null;
  defaultStorageLimitBytes: number;
}
