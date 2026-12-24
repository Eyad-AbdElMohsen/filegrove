import { describe, expect, it } from 'vitest';
import { Disposition } from '../enums/disposition.enum.js';
import { createContentDisposition } from './create-content-disposition.utility.js';

describe('createContentDisposition', () => {
  it.each([
    ['report.pdf', 'report.pdf'],
    ['a "b"; c.txt', 'a%20%22b%22%3B%20c.txt'],
    ["it's (1)*.txt", 'it%27s%20%281%29%2A.txt'],
    ['تقرير.pdf', '%D8%AA%D9%82%D8%B1%D9%8A%D8%B1.pdf'],
  ])('encodes %s', (fileName, encodedName) => {
    expect(createContentDisposition(Disposition.Attachment, fileName)).toBe(
      `attachment; filename*=UTF-8''${encodedName}`,
    );
  });
});
