import type {
  LinkAccess,
  NewShareLink,
  Role,
  ShareLink,
  ShareLinkChanges,
} from '../../api/types/model.type.js';
import type {
  CallOptions,
  Page,
  PageOptions,
} from '../../api/types/page.type.js';
import type { DriveContext } from '../types/drive-context.type.js';

/** Sharing with people who have no account. */
export class LinksService {
  constructor(private readonly context: DriveContext) {}

  /** What anyone may do who has the link of the node itself. */
  getAccess(nodeId: string, { signal }: CallOptions = {}): Promise<LinkAccess> {
    return this.context.api.request('get', '/v1/nodes/{nodeId}/link-access', {
      path: { nodeId },
      signal,
    });
  }

  /** Null turns it off. */
  async setAccess(
    nodeId: string,
    role: Exclude<Role, 'owner'> | null,
    { signal }: CallOptions = {},
  ): Promise<LinkAccess> {
    const access = await this.context.api.request(
      'put',
      '/v1/nodes/{nodeId}/link-access',
      { path: { nodeId }, body: { role }, signal },
    );
    this.context.reportChange({ action: 'share', nodeIds: [nodeId] });

    return access;
  }

  /** The links with their own password and end date. */
  list(
    nodeId: string,
    { limit, cursor, signal }: PageOptions = {},
  ): Promise<Page<ShareLink>> {
    return this.context.api.request('get', '/v1/nodes/{nodeId}/share-links', {
      path: { nodeId },
      query: { limit, cursor },
      signal,
    });
  }

  async create(
    nodeId: string,
    input: NewShareLink,
    { signal }: CallOptions = {},
  ): Promise<ShareLink> {
    const link = await this.context.api.request(
      'post',
      '/v1/nodes/{nodeId}/share-links',
      { path: { nodeId }, body: input, signal },
    );
    this.context.reportChange({ action: 'share', nodeIds: [nodeId] });

    return link;
  }

  /** Null removes the password or the end date. */
  async update(
    shareLinkId: string,
    changes: ShareLinkChanges,
    { signal }: CallOptions = {},
  ): Promise<ShareLink> {
    const link = await this.context.api.request(
      'patch',
      '/v1/share-links/{shareLinkId}',
      { path: { shareLinkId }, body: changes, signal },
    );
    this.context.reportChange({ action: 'share', nodeIds: [link.nodeId] });

    return link;
  }

  async delete(
    shareLinkId: string,
    { signal }: CallOptions = {},
  ): Promise<void> {
    await this.context.api.request('delete', '/v1/share-links/{shareLinkId}', {
      path: { shareLinkId },
      signal,
    });
    this.context.reportChange({ action: 'share', nodeIds: [] });
  }
}
