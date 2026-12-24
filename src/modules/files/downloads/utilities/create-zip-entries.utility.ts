import { findAvailableName } from '../../data/utilities/find-available-name.utility.js';
import type { ZipEntry } from '../types/zip-entry.type.js';
import type { ZipItem } from '../types/zip-item.type.js';
import { createPortableName } from './create-portable-name.utility.js';

/**
 * Gives every item its path in the zip. Folders must come before what is inside
 * them. Two items can share a name: picked from different folders, a file and a
 * folder in one place, or names that differ only in case, which is one name on
 * Windows. The second one gets a number.
 */
export function createZipEntries(items: ZipItem[]): ZipEntry[] {
  const folderPaths = new Map<string | null, string>([[null, '']]);
  const takenNames = new Map<string, Set<string>>();

  return items.map(({ id, parentId, type, name, ...item }) => {
    const folderPath = folderPaths.get(parentId);

    if (folderPath === undefined) {
      throw new Error(`The folder of item ${id} is missing`);
    }

    const namesInFolder = takenNames.get(folderPath) ?? new Set<string>();
    const availableName = findAvailableName(
      { type, name: createPortableName(name) },
      { has: (candidate) => namesInFolder.has(candidate.toLowerCase()) },
    );
    const path = `${folderPath}${availableName}`;

    takenNames.set(folderPath, namesInFolder.add(availableName.toLowerCase()));
    folderPaths.set(id, `${path}/`);

    return {
      path,
      fileId: item.fileId,
      sizeBytes: item.sizeBytes ?? 0,
      updatedAt: item.updatedAt,
    };
  });
}
