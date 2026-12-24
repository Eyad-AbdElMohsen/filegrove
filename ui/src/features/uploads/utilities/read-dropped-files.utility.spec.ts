import { describe, expect, it } from 'vitest';
import type { DroppedItem } from '../types/dropped-item.type.js';
import { readDroppedFiles } from './read-dropped-files.utility.js';

function dropFile(file: File): DroppedItem {
  return { kind: 'file', getFile: () => Promise.resolve(file) };
}

function dropFolder(name: string, entries: DroppedItem[]): DroppedItem {
  return {
    kind: 'directory',
    name,
    getEntries: async function* () {
      yield* await Promise.resolve(entries);
    },
  };
}

describe('readDroppedFiles', () => {
  it('finds the files in folders, and the folders without any', async () => {
    const plan = new File([], 'plan.pdf');
    const photo = new File([], 'photo.png');

    const files = await readDroppedFiles([
      { kind: 'text' },
      dropFile(plan),
      dropFolder('Photos', [
        dropFolder('2025', [dropFile(photo)]),
        dropFolder('Empty', []),
      ]),
    ]);

    expect(files).toEqual({
      files: [
        { file: plan, folderPath: [] },
        { file: photo, folderPath: ['Photos', '2025'] },
      ],
      emptyFolderPaths: [['Photos', 'Empty']],
    });
  });
});
