import { FilegroveApiError } from '../../../api/errors/filegrove-api.error.js';
import type { ApiClient, Schemas } from '../../../api/types/api-client.type.js';
import { getData } from '../../../api/utilities/get-data.utility.js';
import type { SharedItem } from '../types/shared-item.type.js';
import type { SharedTarget } from '../types/shared-target.type.js';

/**
 * Reads a shared item without an account. Core has other addresses for each kind
 * of link, and only a share link needs a visitor token, which stays in here.
 */
export class SharedItemsService {
  private visitorToken = '';

  constructor(
    private readonly api: ApiClient,
    private readonly target: SharedTarget,
  ) {}

  /** Returns null when the link needs a password. */
  async open(
    password: string | undefined,
    signal: AbortSignal,
  ): Promise<SharedItem | null> {
    if (this.target.kind === 'node') {
      const node = getData(
        await this.api.GET('/v1/public/nodes/{nodeId}', {
          params: { path: { nodeId: this.target.nodeId } },
          signal,
        }),
      );

      return { allowDownload: true, expiresInSeconds: null, node };
    }

    try {
      const { visitorToken, ...item } = getData(
        await this.api.POST('/v1/public/share-links/open', {
          body: { token: this.target.token, password },
          signal,
        }),
      );
      this.visitorToken = visitorToken;

      return item;
    } catch (error) {
      if (
        error instanceof FilegroveApiError &&
        error.code === 'PASSWORD_REQUIRED'
      ) {
        return null;
      }

      throw error;
    }
  }

  async listFolder(
    folderId: string,
    cursor: string | undefined,
    signal: AbortSignal,
  ): Promise<Schemas['PublicNodePageResponseDto']> {
    const request = {
      params: { path: { nodeId: folderId }, query: { cursor } },
      signal,
    };

    return getData(
      this.target.kind === 'node'
        ? await this.api.GET('/v1/public/nodes/{nodeId}/children', request)
        : await this.api.GET('/v1/public/share-links/nodes/{nodeId}/children', {
            ...request,
            headers: this.createHeaders(),
          }),
    );
  }

  async getFileUrl(
    fileId: string,
    disposition: 'attachment' | 'inline',
    signal: AbortSignal,
  ): Promise<string> {
    const request = {
      params: { path: { nodeId: fileId }, query: { disposition } },
      signal,
    };
    const { url } = getData(
      this.target.kind === 'node'
        ? await this.api.GET('/v1/public/nodes/{nodeId}/download', request)
        : await this.api.GET('/v1/public/share-links/nodes/{nodeId}/download', {
            ...request,
            headers: this.createHeaders(),
          }),
    );

    return url;
  }

  private createHeaders(): HeadersInit {
    return { Authorization: `Bearer ${this.visitorToken}` };
  }
}
