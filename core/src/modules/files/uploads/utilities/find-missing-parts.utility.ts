import type { StoredPart } from '../../../storage/types/storage-part.type.js';
import type { Upload } from '../entities/upload.entity.js';
import { countParts } from './count-parts.utility.js';
import { getPartSize } from './get-part-size.utility.js';

/** Returns the numbers of the parts that storage does not have in full. */
export function findMissingParts(
  upload: Pick<Upload, 'sizeBytes' | 'partSizeBytes'>,
  storedParts: Pick<StoredPart, 'partNumber' | 'sizeBytes'>[],
): number[] {
  const storedSizes = new Map(
    storedParts.map(({ partNumber, sizeBytes }) => [partNumber, sizeBytes]),
  );
  const partCount = countParts(upload.sizeBytes, upload.partSizeBytes);
  const partNumbers = Array.from({ length: partCount }, (_part, i) => i + 1);

  return partNumbers.filter(
    (partNumber) =>
      storedSizes.get(partNumber) !== getPartSize(upload, partNumber),
  );
}
