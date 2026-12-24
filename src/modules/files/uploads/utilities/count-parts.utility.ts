/** An empty file still has one part, which is empty too. */
export function countParts(
  fileSizeBytes: number,
  partSizeBytes: number,
): number {
  return Math.max(1, Math.ceil(fileSizeBytes / partSizeBytes));
}
