import type { Upload } from '../entities/upload.entity.js';

/** Every part has the same size, but the last one holds only what is left. */
export function getPartSize(
  { sizeBytes, partSizeBytes }: Pick<Upload, 'sizeBytes' | 'partSizeBytes'>,
  partNumber: number,
): number {
  const offset = (partNumber - 1) * partSizeBytes;

  return Math.min(partSizeBytes, sizeBytes - offset);
}
