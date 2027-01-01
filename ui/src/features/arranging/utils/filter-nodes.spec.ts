import { describe, expect, it } from 'vitest';
import {
  createFile,
  createFolder,
} from '../../../../test/mocks/create-node.js';
import { filterNodes } from './filter-nodes.js';

const NODES = [
  createFolder({ name: 'Work' }),
  createFile({ name: 'photo.png', mimeType: 'image/png' }),
  createFile({ name: 'notes.txt', mimeType: 'text/plain' }),
  createFile({ name: 'font.ttf', mimeType: 'font/ttf' }),
];

describe('filterNodes', () => {
  it.each([
    ['all', ['Work', 'photo.png', 'notes.txt', 'font.ttf']],
    ['folders', ['Work']],
    ['images', ['photo.png']],
    ['documents', ['notes.txt']],
    ['others', ['font.ttf']],
    ['videos', []],
  ] as const)('shows %s', (filter, names) => {
    expect(filterNodes(NODES, filter).map(({ name }) => name)).toEqual(names);
  });
});
