import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { EntityManager } from 'typeorm';
import type { PageQueryDto } from '../../../../common/dtos/page-query.dto.js';
import { NodeRole } from '../../permissions/enums/node-role.enum.js';
import { NodeAccessService } from '../../permissions/services/node-access.service.js';
import type { VisibleNode } from '../../permissions/types/visible-node.type.js';
import { createNodeNotFoundException } from '../../permissions/utilities/create-node-not-found-exception.utility.js';
import type {
  NodeDetails,
  NodeView,
  NodeViewPage,
} from '../types/node-view.type.js';
import { BreadcrumbsService } from './breadcrumbs.service.js';
import { FolderContentsService } from './folder-contents.service.js';
import { NodeViewsService } from './node-views.service.js';

/**
 * A read that checks a role and then loads data uses REPEATABLE READ, so both
 * steps see the same moment and a change in between cannot leak an item.
 */
@Injectable()
export class BrowseNodesService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly folderContentsService: FolderContentsService,
    private readonly nodeAccessService: NodeAccessService,
    private readonly nodeViewsService: NodeViewsService,
    private readonly breadcrumbsService: BreadcrumbsService,
  ) {}

  getNode(userId: string, nodeId: string): Promise<NodeDetails> {
    return this.dataSource.transaction('REPEATABLE READ', async (manager) => {
      const { node } = await this.requireVisibleNode(manager, userId, nodeId);

      const [view] = await this.nodeViewsService.create(manager, userId, [
        node,
      ]);

      if (!view) {
        throw createNodeNotFoundException();
      }

      return {
        view,
        ancestors: await this.breadcrumbsService.find(manager, userId, nodeId),
      };
    });
  }

  /** Keeps the order of the ids and leaves out what the user may not see. */
  findNodes(userId: string, nodeIds: string[]): Promise<NodeView[]> {
    return this.dataSource.transaction('REPEATABLE READ', async (manager) => {
      const nodes = await this.nodeAccessService.findVisibleNodes(
        manager,
        userId,
        nodeIds,
      );

      return this.nodeViewsService.create(manager, userId, nodes);
    });
  }

  /**
   * Whoever sees a folder sees everything inside it. In trash, owners see only
   * their own items.
   */
  listFolder(
    userId: string,
    folderId: string,
    page: PageQueryDto,
  ): Promise<NodeViewPage> {
    return this.dataSource.transaction('REPEATABLE READ', async (manager) => {
      const { node, isInTrash } = await this.requireVisibleNode(
        manager,
        userId,
        folderId,
      );
      this.nodeAccessService.assertFolder(node);

      const nodePage = await this.folderContentsService.list(
        manager,
        { containerId: node.id, ownerId: isInTrash ? userId : undefined },
        page,
      );

      return this.nodeViewsService.createPage(manager, userId, nodePage);
    });
  }

  private async requireVisibleNode(
    manager: EntityManager,
    userId: string,
    nodeId: string,
  ): Promise<VisibleNode> {
    const [visibleNode] = await this.nodeAccessService.requireVisibleNodes(
      manager,
      userId,
      [nodeId],
      NodeRole.Viewer,
    );

    if (!visibleNode) {
      throw createNodeNotFoundException();
    }

    return visibleNode;
  }
}
