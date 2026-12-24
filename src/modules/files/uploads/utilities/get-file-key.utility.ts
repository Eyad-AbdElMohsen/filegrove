/** Where the bytes of a file are in storage. */
export function getFileKey(fileId: string): string {
  return `files/${fileId}`;
}
