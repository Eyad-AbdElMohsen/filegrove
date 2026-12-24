import { describe, expect, it } from 'vitest';
import { formatFileSize } from './format-file-size.utility.js';

describe('formatFileSize', () => {
  it.each([
    [0, '0 bytes'],
    [1, '1 byte'],
    [1023, '1,023 bytes'],
    [1024, '1 kB'],
    [1536, '1.5 kB'],
    [1024 ** 2 - 1, '1 MB'],
    [5 * 1024 ** 3, '5 GB'],
    [2000 * 1024 ** 4, '2,000 TB'],
  ])('writes %i as %s', (sizeBytes, text) => {
    expect(formatFileSize(sizeBytes, 'en')).toBe(text);
  });

  it.each([
    [1, 'بايت'],
    [1024, 'كيلوبايت'],
    [1024 ** 2, 'ميغابايت'],
    [1024 ** 3, 'غيغابايت'],
  ])('writes the unit of %i as a whole word in Arabic', (sizeBytes, unit) => {
    expect(formatFileSize(sizeBytes, 'ar')).toContain(unit);
  });
});
