import { describe, expect, it } from 'vitest';
import { NodeType } from '../../data/enums/node-type.enum.js';
import { findAvailableName } from './find-available-name.utility.js';

describe('findAvailableName', () => {
  it.each([
    [NodeType.File, 'report.pdf', [], 'report.pdf'],
    [NodeType.File, 'report.pdf', ['report.pdf'], 'report (1).pdf'],
    [
      NodeType.File,
      'report.pdf',
      ['report.pdf', 'report (1).pdf', 'report (3).pdf'],
      'report (2).pdf',
    ],
    [NodeType.File, '.gitignore', ['.gitignore'], '.gitignore (1)'],
    [NodeType.File, 'archive.tar.gz', ['archive.tar.gz'], 'archive.tar (1).gz'],
    [NodeType.Folder, 'v1.2', ['v1.2'], 'v1.2 (1)'],
  ])('%s %j with %j taken becomes %j', (type, name, taken, expected) => {
    expect(findAvailableName({ type, name }, new Set(taken))).toBe(expected);
  });

  it('shortens a long name to make room for the number', () => {
    const name = `${'a'.repeat(251)}.pdf`;

    const result = findAvailableName(
      { type: NodeType.File, name },
      new Set([name]),
    );

    expect(result).toBe(`${'a'.repeat(247)} (1).pdf`);
  });

  it('does not cut an emoji in half', () => {
    const name = '😀'.repeat(255);

    const result = findAvailableName(
      { type: NodeType.Folder, name },
      new Set([name]),
    );

    expect(result).toBe(`${'😀'.repeat(251)} (1)`);
  });
});
