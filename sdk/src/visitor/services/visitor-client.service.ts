import { ApiClient } from '../../api/services/api-client.service.js';
import type { FileUrl, PublicNode } from '../../api/types/model.type.js';
import type { Page, PageOptions } from '../../api/types/page.type.js';
import type { FileUrlOptions } from '../../drive/types/file-options.type.js';
import type {
  OpenedLink,
  OpenOptions,
  SharedLink,
  VisitorClientOptions,
} from '../types/visitor.type.js';

/** Reads what a link shares, without an account. Call `open` first. */
export class VisitorClient {
  private readonly api: ApiClient;

  private readonly link: SharedLink;

  /** Only a share link needs one. */
  private headers: Record<string, string> = {};

  constructor({ apiUrl, link }: VisitorClientOptions) {
    this.link = link;
    this.api = new ApiClient({
      signal: new AbortController().signal,
      connect: () =>
        Promise.resolve({
          apiUrl: apiUrl.replace(/\/+$/, ''),
          headers: this.headers,
        }),
    });
  }

  /** Fails with `PASSWORD_REQUIRED` when the link needs one. */
  async open({ password, signal }: OpenOptions = {}): Promise<OpenedLink> {
    if (this.link.nodeId !== undefined) {
      const node = await this.api.request('get', '/v1/public/nodes/{nodeId}', {
        path: { nodeId: this.link.nodeId },
        signal,
      });

      return { node, allowDownload: true, expiresInSeconds: null };
    }

    const { visitorToken, ...opened } = await this.api.request(
      'post',
      '/v1/public/share-links/open',
      { body: { token: this.link.token, password }, signal },
    );
    this.headers = { Authorization: `Bearer ${visitorToken}` };

    return opened;
  }

  listFolder(
    folderId: string,
    { limit, cursor, signal }: PageOptions = {},
  ): Promise<Page<PublicNode>> {
    return this.api.request(
      'get',
      this.link.nodeId === undefined
        ? '/v1/public/share-links/nodes/{nodeId}/children'
        : '/v1/public/nodes/{nodeId}/children',
      { path: { nodeId: folderId }, query: { limit, cursor }, signal },
    );
  }

  /** The URL works for a few minutes, for anyone. Ask for a new one each time. */
  getUrl(
    fileId: string,
    { disposition, signal }: FileUrlOptions = {},
  ): Promise<FileUrl> {
    return this.api.request(
      'get',
      this.link.nodeId === undefined
        ? '/v1/public/share-links/nodes/{nodeId}/download'
        : '/v1/public/nodes/{nodeId}/download',
      { path: { nodeId: fileId }, query: { disposition }, signal },
    );
  }
}
