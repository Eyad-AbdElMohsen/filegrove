import type { DriveClient } from '@filegrove/sdk';
import type { ChosenFile } from '../types/chosen-files.type.js';
import type { NewUpload } from '../types/new-upload.type.js';
import type { FolderCreationService } from './folder-creation.service.js';

/** The uploads of new files. Their folders are created when they start. */
export function planUploads(
  drive: DriveClient,
  files: ChosenFile[],
  folders: FolderCreationService,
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
