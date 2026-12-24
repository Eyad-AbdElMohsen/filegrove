/** Zips are temporary, so a bucket can have its own rules for them. */
export function getZipKey(fileId: string): string {
  return `zips/${fileId}`;
}
