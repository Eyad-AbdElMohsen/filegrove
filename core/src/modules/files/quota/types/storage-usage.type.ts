export interface StorageUsage {
  limitBytes: number;
  /** Every file the user owns, also in trash and in the folders of others. */
  usedBytes: number;
  /** Held for uploads that are not complete yet. */
  reservedBytes: number;
}
