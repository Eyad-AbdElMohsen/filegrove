import { describe, expect, it } from 'vitest';
import {
  MAX_FILE_SIZE_BYTES,
  MAX_PARTS_PER_UPLOAD,
} from '../constants/upload.constant.js';
import { choosePartSize } from './choose-part-size.utility.js';
import { countParts } from './count-parts.utility.js';

const MEBIBYTE = 1024 ** 2;

describe('choosePartSize', () => {
  it.each([
    [0, 16],
    [16_000 * MEBIBYTE, 16],
    [16_000 * MEBIBYTE + 1, 17],
    [MAX_FILE_SIZE_BYTES, 5 * 1024],
  ])('splits %i bytes into parts of %i MiB', (fileSize, partSize) => {
    expect(choosePartSize(fileSize)).toBe(partSize * MEBIBYTE);
    expect(countParts(fileSize, choosePartSize(fileSize))).toBeLessThanOrEqual(
      MAX_PARTS_PER_UPLOAD,
    );
  });
});
