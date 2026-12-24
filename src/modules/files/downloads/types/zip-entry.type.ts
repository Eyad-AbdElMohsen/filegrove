export interface ZipEntry {
  path: string;
  /** Null for folders. */
  fileId: string | null;
  sizeBytes: number;
  updatedAt: Date;
}
