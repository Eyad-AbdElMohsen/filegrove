/**
 * Where the bytes of a file are in storage. The key never changes, so renames,
 * moves and new owners only touch the database. It holds no names or folder
 * ids, because everyone who gets a signed URL can read it.
 */
export function getFileKey(fileId: string): string {
  return `files/${fileId}`;
}
