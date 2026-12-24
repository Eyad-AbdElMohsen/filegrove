export interface StorageUpload {
  /** Where the object appears once the upload is complete. */
  key: string;
  /** The id that storage gave the upload. */
  uploadId: string;
}
