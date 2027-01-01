import { describe, expect, it } from 'vitest';
import {
  createFile,
  createFolder,
} from '../../../../test/mocks/create-node.js';
import { sortNodes } from './sort-nodes.js';

const NODES = [
  createFile({
    name: 'file 10.txt',
    sizeBytes: 5,
    updatedAt: '2026-01-03T00:00:00Z',
  }),
  createFile({
    name: 'file 2.txt',
    sizeBytes: 9,
    updatedAt: '2026-01-01T00:00:00Z',
  }),
  createFolder({ name: 'Work', updatedAt: '2026-01-02T00:00:00Z' }),
  createFile({
    name: 'a.pdf',
    sizeBytes: 9,
    updatedAt: '2026-01-02T00:00:00Z',
  }),
];

describe('sortNodes', () => {
  it.each([
    ['name', 'ascending', ['Work', 'a.pdf', 'file 2.txt', 'file 10.txt']],
    ['name', 'descending', ['Work', 'file 10.txt', 'file 2.txt', 'a.pdf']],
    ['updatedAt', 'ascending', ['Work', 'file 2.txt', 'a.pdf', 'file 10.txt']],
    ['size', 'descending', ['Work', 'a.pdf', 'file 2.txt', 'file 10.txt']],
    ['kind', 'ascending', ['Work', 'a.pdf', 'file 2.txt', 'file 10.txt']],
  ] as const)('sorts by %s, %s', (field, direction, names) => {
    const sorted = sortNodes(NODES, { direction, field }, 'en');

    expect(sorted.map(({ name }) => name)).toEqual(names);
  });

  it('leaves the order of core alone', () => {
    expect(sortNodes(NODES, null, 'en')).toBe(NODES);
  });
});
