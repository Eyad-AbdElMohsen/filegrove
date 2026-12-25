import { MAX_ITEMS_PER_REQUEST } from '../../api/constants/request.constant.js';
import { iteratePages } from '../../api/services/iterate-pages.service.js';
import type {
  Access,
  Member,
  Node,
  NodeDetails,
  NodeView,
  RemovalPreview,
} from '../../api/types/model.type.js';
import type {
  CallOptions,
  Page,
  PageOptions,
} from '../../api/types/page.type.js';
import { hasCode } from '../../api/utilities/has-code.utility.js';
import { toUserId } from '../../api/utilities/to-user-id.utility.js';
import { splitIntoChunks } from '../../api/utilities/split-into-chunks.utility.js';
import type { DriveContext } from '../types/drive-context.type.js';
import type {
  FindOptions,
  MoveInput,
  NodeListOptions,
  ShareInput,
} from '../types/node-options.type.js';

/** Files and folders. Actions on several of them do all or nothing. */
export class NodesService {
  constructor(private readonly context: DriveContext) {}

  /** One page of what is directly inside a folder, or in a section. */
  list(options: NodeListOptions = {}): Promise<Page<NodeView>> {
    const { parentId, section = 'myFiles', limit, cursor, signal } = options;

    return parentId
      ? this.context.api.request('get', '/v1/nodes/{nodeId}/children', {
          path: { nodeId: parentId },
          query: { limit, cursor },
          signal,
        })
      : this.context.api.request('get', '/v1/nodes', {
          query: { section, limit, cursor },
          signal,
        });
  }

  /** The same without pages, for `for await`. */
  iterate(
    options: NodeListOptions = {},
  ): AsyncGenerator<NodeView, void, undefined> {
    return iteratePages((cursor = options.cursor) =>
      this.list({ ...options, cursor }),
    );
  }

  search(
    name: string,
    { limit, cursor, signal }: PageOptions = {},
  ): Promise<Page<NodeView>> {
    return this.context.api.request('get', '/v1/search', {
      query: { name, limit, cursor },
      signal,
    });
  }

  /** Fails with `NODE_NOT_FOUND` when the user may not see it. */
  get(nodeId: string, { signal }: CallOptions = {}): Promise<NodeDetails> {
    return this.context.api.request('get', '/v1/nodes/{nodeId}', {
      path: { nodeId },
      signal,
    });
  }

  /**
   * Returns null when the user may not see it, or when it is not inside the
   * folder. What is in trash is not inside any folder.
   */
  async find(
    nodeId: string,
    { inside, signal }: FindOptions = {},
  ): Promise<NodeDetails | null> {
    try {
      const node = await this.get(nodeId, { signal });
      const isInside =
        !node.isInTrash && node.ancestors.some(({ id }) => id === inside);

      return inside === undefined || isInside ? node : null;
    } catch (error) {
      if (hasCode(error, 'NODE_NOT_FOUND')) {
        return null;
      }

      throw error;
    }
  }

  /** Keeps the order, and leaves out what the user may not see. */
  async getMany(
    nodeIds: string[],
    { signal }: CallOptions = {},
  ): Promise<NodeView[]> {
    const pages = await Promise.all(
      splitIntoChunks([...new Set(nodeIds)], MAX_ITEMS_PER_REQUEST).map(
        (chunk) =>
          this.context.api.request('post', '/v1/nodes/lookup', {
            body: { nodeIds: chunk },
            isRepeatable: true,
            signal,
          }),
      ),
    );

    return pages.flatMap(({ items }) => items);
  }

  /** A taken name becomes `name (1)`, so use the name in the answer. */
  async rename(
    nodeId: string,
    name: string,
    { signal }: CallOptions = {},
  ): Promise<Node> {
    const node = await this.context.api.request('patch', '/v1/nodes/{nodeId}', {
      path: { nodeId },
      body: { name },
      signal,
    });
    this.context.reportChange({ action: 'rename', nodeIds: [nodeId] });

    return node;
  }

  /**
   * Moves them into another folder. A name that is taken there becomes
   * `name (1)`, so use the names in the answer.
   */
  async move(
    nodeIds: string[] | string,
    { to }: MoveInput,
    { signal }: CallOptions = {},
  ): Promise<Node[]> {
    const ids = toList(nodeIds);
    const { items } = await this.context.api.request('post', '/v1/nodes/move', {
      body: { nodeIds: ids, destinationId: to },
      signal,
    });
    this.context.reportChange({ action: 'move', nodeIds: ids });

    return items;
  }

  /** Puts nodes from one folder into a new folder in the same place. */
  async group(
    nodeIds: string[],
    name: string,
    { signal }: CallOptions = {},
  ): Promise<Node> {
    const folder = await this.context.api.request('post', '/v1/nodes/group', {
      body: { nodeIds, name },
      signal,
    });
    this.context.reportChange({ action: 'group', nodeIds: [folder.id] });

    return folder;
  }

  async trash(
    nodeIds: string[] | string,
    { signal }: CallOptions = {},
  ): Promise<Node[]> {
    const ids = toList(nodeIds);
    const { items } = await this.context.api.request(
      'post',
      '/v1/nodes/trash',
      { body: { nodeIds: ids }, signal },
    );
    this.context.reportChange({ action: 'trash', nodeIds: ids });

    return items;
  }

  async restore(
    nodeIds: string[] | string,
    { signal }: CallOptions = {},
  ): Promise<Node[]> {
    const ids = toList(nodeIds);
    const { items } = await this.context.api.request(
      'post',
      '/v1/nodes/restore',
      { body: { nodeIds: ids }, signal },
    );
    this.context.reportChange({ action: 'restore', nodeIds: ids });

    return items;
  }

  /** Deletes what is in trash for good. */
  async delete(
    nodeIds: string[] | string,
    { signal }: CallOptions = {},
  ): Promise<void> {
    const ids = toList(nodeIds);
    await this.context.api.request('post', '/v1/nodes/delete', {
      body: { nodeIds: ids },
      signal,
    });
    this.context.reportChange({ action: 'delete', nodeIds: ids });
  }

  /** Sends nodes of others out of the own drive, back to their owners. */
  async remove(
    nodeIds: string[] | string,
    { signal }: CallOptions = {},
  ): Promise<void> {
    const ids = toList(nodeIds);
    await this.context.api.request('post', '/v1/nodes/remove', {
      body: { nodeIds: ids },
      signal,
    });
    this.context.reportChange({ action: 'remove', nodeIds: ids });
  }

  /** Tells how much `remove` would change, without doing it. */
  previewRemoval(
    nodeIds: string[] | string,
    { signal }: CallOptions = {},
  ): Promise<RemovalPreview> {
    return this.context.api.request('post', '/v1/nodes/remove/preview', {
      body: { nodeIds: toList(nodeIds) },
      isRepeatable: true,
      signal,
    });
  }

  /** Marks it for this user only, so `onChange` is not called. */
  async star(nodeId: string, { signal }: CallOptions = {}): Promise<void> {
    await this.context.api.request('put', '/v1/nodes/{nodeId}/star', {
      path: { nodeId },
      isRepeatable: true,
      signal,
    });
  }

  async unstar(nodeId: string, { signal }: CallOptions = {}): Promise<void> {
    await this.context.api.request('delete', '/v1/nodes/{nodeId}/star', {
      path: { nodeId },
      isRepeatable: true,
      signal,
    });
  }

  /** Everyone with a role on it, also through a folder above. */
  listMembers(
    nodeId: string,
    { limit, cursor, signal }: PageOptions = {},
  ): Promise<Page<Member>> {
    return this.context.api.request('get', '/v1/nodes/{nodeId}/grants', {
      path: { nodeId },
      query: { limit, cursor },
      signal,
    });
  }

  /** Gives another user a role, or changes it. Safe to repeat. */
  async share(
    nodeId: string,
    { userId, role }: ShareInput,
    { signal }: CallOptions = {},
  ): Promise<Access> {
    const access = await this.context.api.request(
      'put',
      '/v1/nodes/{nodeId}/grants/{userId}',
      { path: { nodeId, userId: toUserId(userId) }, body: { role }, signal },
    );
    this.context.reportChange({ action: 'share', nodeIds: [nodeId] });

    return access;
  }

  /**
   * Takes the role away. Also succeeds when there is none. Returns what is
   * left, such as a role from a link.
   */
  async unshare(
    nodeId: string,
    { userId }: Pick<ShareInput, 'userId'>,
    { signal }: CallOptions = {},
  ): Promise<Access> {
    const session = await this.context.getSession();
    const access = await this.context.api.request(
      'delete',
      '/v1/nodes/{nodeId}/grants/{userId}',
      { path: { nodeId, userId: toUserId(userId) }, signal },
    );
    this.context.reportChange({
      action: toUserId(userId) === session.userId ? 'leave' : 'share',
      nodeIds: [nodeId],
    });

    return access;
  }
}

function toList(nodeIds: string[] | string): string[] {
  return typeof nodeIds === 'string' ? [nodeIds] : nodeIds;
}
