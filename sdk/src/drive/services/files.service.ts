import { FilegroveError } from '../../api/errors/filegrove.error.js';
import { wait } from '../../api/services/wait.service.js';
import type { FileUrl, Node, NodeDetails } from '../../api/types/model.type.js';
import type { CallOptions } from '../../api/types/page.type.js';
import { Upload } from '../../uploads/services/upload.service.js';
import type {
  ReplaceInput,
  ReplaceOptions,
  UploadInput,
  UploadOptions,
  UploadPlan,
  UploadRunOptions,
} from '../../uploads/types/upload.type.js';
import type { DriveContext } from '../types/drive-context.type.js';
import type {
  FileContent,
  FileUrlOptions,
} from '../types/file-options.type.js';
import type { FindOptions } from '../types/node-options.type.js';
import { getFileName } from '../utilities/get-file-name.utility.js';
import { toBlob } from '../utilities/to-blob.utility.js';
import type { NodesService } from './nodes.service.js';

const UNKNOWN_MIME_TYPE = 'application/octet-stream';

const ZIP_CHECK_MILLISECONDS = 1000;

export class FilesService {
  constructor(
    private readonly context: DriveContext,
    private readonly nodes: NodesService,
  ) {}

  /**
   * Uploads a file of any size. When it fails, it frees the space that
   * Filegrove kept for the file, unless the client is closed.
   */
  upload(content: FileContent, options: UploadOptions = {}): Promise<Node> {
    return runOnce(this.createUpload(content, options), options);
  }

  /** An upload that you start, pause and cancel yourself. */
  createUpload(
    content: FileContent,
    { name, parentId, mimeType }: UploadInput = {},
  ): Upload {
    const blob = toBlob(content, mimeType);
    const fileName = getFileName(content, name);

    return this.create({
      content: blob,
      start: (requestId) =>
        this.context.api.request('post', '/v1/uploads', {
          body: {
            fileName,
            parentId: parentId ?? undefined,
            sizeBytes: blob.size,
            mimeType: blob.type || UNKNOWN_MIME_TYPE,
            requestId,
          },
        }),
      onComplete: ({ id }) => {
        this.context.reportChange({ action: 'upload', nodeIds: [id] });
      },
    });
  }

  /** Gives a file new content. It keeps its id, name, owner and sharing. */
  async replaceContent(
    nodeId: string,
    content: FileContent,
    options: ReplaceOptions = {},
  ): Promise<Node> {
    const contentId =
      options.contentId ??
      (await this.nodes.get(nodeId, { signal: options.signal })).contentId;

    if (contentId === null) {
      throw new FilegroveError('NOT_A_FILE');
    }

    return runOnce(
      this.createReplacement(nodeId, content, { ...options, contentId }),
      options,
    );
  }

  /** Like `createUpload`, for new content of a file. */
  createReplacement(
    nodeId: string,
    content: FileContent,
    { contentId, mimeType }: ReplaceInput & { contentId: string },
  ): Upload {
    const blob = toBlob(content, mimeType);

    return this.create({
      content: blob,
      start: (requestId) =>
        this.context.api.request('post', '/v1/nodes/{nodeId}/content', {
          path: { nodeId },
          body: {
            contentId,
            sizeBytes: blob.size,
            mimeType: blob.type || UNKNOWN_MIME_TYPE,
            requestId,
          },
        }),
      onComplete: () => {
        this.context.reportChange({
          action: 'replaceContent',
          nodeIds: [nodeId],
        });
      },
    });
  }

  /** Like `nodes.find`, and null for a folder too. */
  async find(
    nodeId: string,
    options: FindOptions = {},
  ): Promise<NodeDetails | null> {
    const node = await this.nodes.find(nodeId, options);

    return node?.type === 'file' ? node : null;
  }

  /** The URL works for an hour, for anyone. Ask for a new one each time. */
  getUrl(
    nodeId: string,
    { disposition, signal }: FileUrlOptions = {},
  ): Promise<FileUrl> {
    return this.context.api.request('get', '/v1/nodes/{nodeId}/download', {
      path: { nodeId },
      query: { disposition },
      signal,
    });
  }

  /** Packs files and folders into one zip, and waits until it is ready. */
  async getZipUrl(
    nodeIds: string[],
    { signal }: CallOptions = {},
  ): Promise<FileUrl> {
    const anySignal = signal
      ? AbortSignal.any([signal, this.context.signal])
      : this.context.signal;
    let download = await this.context.api.request('post', '/v1/downloads', {
      body: { nodeIds },
      signal,
    });

    while (download.status === 'pending') {
      // eslint-disable-next-line no-await-in-loop -- asks again after a while
      await wait(ZIP_CHECK_MILLISECONDS, anySignal);
      // eslint-disable-next-line no-await-in-loop
      download = await this.context.api.request(
        'get',
        '/v1/downloads/{downloadId}',
        { path: { downloadId: download.id }, signal },
      );
    }

    if (!download.url) {
      throw new FilegroveError('ZIP_FAILED');
    }

    return { url: download.url, expiresAt: download.expiresAt };
  }

  private create(plan: UploadPlan): Upload {
    return new Upload(this.context.api, this.context.signal, plan);
  }
}

/** Nobody can go on with this upload later, so a failure gives it up. */
async function runOnce(
  upload: Upload,
  { signal, onProgress }: UploadRunOptions,
): Promise<Node> {
  try {
    return await upload.run({ signal, onProgress });
  } catch (error) {
    // The caller does not have to wait for it.
    void upload.cancel().catch(() => undefined);

    throw error;
  }
}
