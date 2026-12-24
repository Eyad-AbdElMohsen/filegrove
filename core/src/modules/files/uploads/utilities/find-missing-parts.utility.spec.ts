import { describe, expect, it } from 'vitest';
import { findMissingParts } from './find-missing-parts.utility.js';

describe('findMissingParts', () => {
  it('returns parts that are absent or have another size', () => {
    const upload = { sizeBytes: 25, partSizeBytes: 10 };

    expect(
      findMissingParts(upload, [
        { partNumber: 1, sizeBytes: 10 },
        { partNumber: 3, sizeBytes: 4 },
      ]),
    ).toEqual([2, 3]);
  });

  it('expects one empty part for an empty file', () => {
    const upload = { sizeBytes: 0, partSizeBytes: 10 };

    expect(findMissingParts(upload, [])).toEqual([1]);
    expect(findMissingParts(upload, [{ partNumber: 1, sizeBytes: 0 }])).toEqual(
      [],
    );
  });
});
