import type { ChosenFiles } from '../types.js';

/** The parts of a dropped item of React Aria that we use. */
export type DroppedItem =
  | { kind: 'file'; getFile: () => Promise<File> }
  | {
      kind: 'directory';
      name: string;
      getEntries: () => AsyncIterable<DroppedItem>;
    }
  | { kind: 'text' };

/** Reads dropped files, and everything inside dropped folders. */
export async function readDroppedFiles(
  items: DroppedItem[],
  folderPath: string[] = [],
): Promise<ChosenFiles> {
  const parts = await Promise.all(
    items.map((item) => readItem(item, folderPath)),
  );

  return {
    files: parts.flatMap(({ files }) => files),
    emptyFolderPaths: parts.flatMap(({ emptyFolderPaths }) => emptyFolderPaths),
  };
}

async function readItem(
  item: DroppedItem,
  folderPath: string[],
): Promise<ChosenFiles> {
  switch (item.kind) {
    case 'file':
      return {
        files: [{ file: await item.getFile(), folderPath }],
        emptyFolderPaths: [],
      };

    case 'directory':
      return readFolder(item, [...folderPath, item.name]);

    case 'text':
      // From another page or drive.
      return { files: [], emptyFolderPaths: [] };
  }
}

async function readFolder(
  { getEntries }: Extract<DroppedItem, { kind: 'directory' }>,
  path: string[],
): Promise<ChosenFiles> {
  const entries: DroppedItem[] = [];

  for await (const entry of getEntries()) {
    entries.push(entry);
  }

  return entries.length === 0
    ? { files: [], emptyFolderPaths: [path] }
    : readDroppedFiles(entries, path);
}
