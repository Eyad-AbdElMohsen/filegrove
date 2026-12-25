import type { ApiClient, Schemas } from '../../../api/types/api-client.type.js';
import { getData } from '../../../api/utilities/get-data.utility.js';
import type { ChosenFile } from '../types/chosen-files.type.js';
import type { NewUpload } from '../types/new-upload.type.js';
import type { FolderCreationService } from './folder-creation.service.js';

const UNKNOWN_MIME_TYPE = 'application/octet-stream';

/** The uploads of new files. Their folders are created when they start. */
export function planUploads(
  api: ApiClient,
  files: ChosenFile[],
  folders: FolderCreationService,
): NewUpload[] {
  return files.map(({ file, folderPath }) => ({
    action: 'upload',
    file,
    fileName: file.name,
    prepare: async () => {
      const parentId = await folders.getFolderId(folderPath);

      return (requestId) => startUpload(api, file, parentId, requestId);
    },
  }));
}

/** Gives a file new content. `contentId` is the content that the user saw. */
export function planReplacement(
  api: ApiClient,
  file: File,
  node: { contentId: string; id: string; name: string },
): NewUpload {
  return {
    action: 'replaceContent',
    file,
    fileName: node.name,
    prepare: () =>
      Promise.resolve((requestId) =>
        startReplacement(api, file, node, requestId),
      ),
  };
}

async function startUpload(
  api: ApiClient,
  { name, size, type }: File,
  parentId: string | null,
  requestId: string,
): Promise<Schemas['UploadResponseDto']> {
  return getData(
    await api.POST('/v1/uploads', {
      body: {
        fileName: name,
        mimeType: type || UNKNOWN_MIME_TYPE,
        parentId,
        requestId,
        sizeBytes: size,
      },
    }),
  );
}

async function startReplacement(
  api: ApiClient,
  { size, type }: File,
  { contentId, id }: { contentId: string; id: string },
  requestId: string,
): Promise<Schemas['UploadResponseDto']> {
  return getData(
    await api.POST('/v1/nodes/{nodeId}/content', {
      params: { path: { nodeId: id } },
      body: {
        contentId,
        mimeType: type || UNKNOWN_MIME_TYPE,
        requestId,
        sizeBytes: size,
      },
    }),
  );
}
