import type { DriveClient } from '@filegrove/sdk';
import type { ChosenFile, NewUpload } from '../types.js';
import type { FolderCreation } from './folder-creation.js';

/** The uploads of new files. Their folders are created when they start. */
export function planUploads(
  drive: DriveClient,
  files: ChosenFile[],
  folders: FolderCreation,
): NewUpload[] {
  return files.map(({ file, folderPath }) => ({
    fileName: file.name,
    sizeBytes: file.size,
    prepare: async () =>
      drive.files.createUpload(file, {
        parentId: await folders.getFolderId(folderPath),
      }),
  }));
}
