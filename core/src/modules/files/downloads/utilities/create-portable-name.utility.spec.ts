import { describe, expect, it } from 'vitest';
import { createPortableName } from './create-portable-name.utility.js';

describe('createPortableName', () => {
  it.each([
    ['report.txt', 'report.txt'],
    ['Résumé.pdf', 'Résumé.pdf'],
    ['c:a?.txt', 'c_a_.txt'],
    ['Report. .', 'Report_'],
    ['...', '_'],
    ['NUL.txt', '_NUL.txt'],
    ['com1', '_com1'],
    ['console.log', 'console.log'],
  ])('changes %s to %s', (name, expected) => {
    expect(createPortableName(name)).toBe(expected);
  });
});
