import { describe, expect, it } from 'vitest';
import { NodeType } from '../../data/enums/node-type.enum.js';
import type { ZipItem } from '../types/zip-item.type.js';
import { createZipEntries } from './create-zip-entries.utility.js';

function createItem(
  id: string,
  name: string,
  parentId: string | null = null,
  type = NodeType.File,
): ZipItem {
  return {
    id,
    name,
    parentId,
    type,
    fileId: type === NodeType.File ? id : null,
    sizeBytes: type === NodeType.File ? 1 : null,
    updatedAt: new Date(0),
  };
}

function getPaths(items: ZipItem[]): string[] {
  return createZipEntries(items).map(({ path }) => path);
}

describe('createZipEntries', () => {
  it('puts items in their folders', () => {
    const paths = getPaths([
      createItem('a', 'Folder', null, NodeType.Folder),
      createItem('b', 'Inside', 'a', NodeType.Folder),
      createItem('c', 'file.txt', 'b'),
    ]);

    expect(paths).toEqual([
      'Folder',
      'Folder/Inside',
      'Folder/Inside/file.txt',
    ]);
  });

  it('numbers equal names, also of a file and a folder', () => {
    const paths = getPaths([
      createItem('a', 'same', null, NodeType.Folder),
      createItem('b', 'same'),
      createItem('c', 'file.txt'),
      createItem('d', 'file.txt'),
      createItem('e', 'file.txt', 'a'),
    ]);

    expect(paths).toEqual([
      'same',
      'same (1)',
      'file.txt',
      'file (1).txt',
      'same/file.txt',
    ]);
  });

  it('treats names that differ only in case as equal', () => {
    const paths = getPaths([
      createItem('a', 'Report.txt'),
      createItem('b', 'report.txt'),
    ]);

    expect(paths).toEqual(['Report.txt', 'report (1).txt']);
  });
});
