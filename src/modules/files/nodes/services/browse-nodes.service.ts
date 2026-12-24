import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { EntityManager } from 'typeorm';
import type { PageQueryDto } from '../../../../common/dtos/page-query.dto.js';
import type { Node } from '../../data/entities/node.entity.js';
import { NodeRole } from '../../permissions/enums/node-role.enum.js';
import { HiddenParentsService } from '../../permissions/services/hidden-parents.service.js';
import { NodeAccessService } from '../../permissions/services/node-access.service.js';
import type { VisibleNode } from '../../permissions/types/visible-node.type.js';
import { createNodeNotFoundException } from '../../permissions/utilities/create-node-not-found-exception.utility.js';
import type { SectionQueryDto } from '../dtos/section-query.dto.js';
import { NodeSection } from '../enums/node-section.enum.js';
import { SharedNodesPageQuery } from '../queries/shared-nodes-page.query.js';
import { TrashPageQuery } from '../queries/trash-page.query.js';
import type { NodePage } from '../types/node-page.type.js';
import { createNodePage } from '../utilities/create-node-page.utility.js';
import { decodeTimeCursor } from '../../../../common/utilities/decode-time-cursor.utility.js';
import { FolderContentsService } from './folder-contents.service.js';

/**
 * A read that checks a role and then loads data uses REPEATABLE READ, so both
 * steps see the same moment and a change in between cannot leak an item.
 */
@Injectable()
export class BrowseNodesService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly folderContentsService: FolderContentsService,
    private readonly sharedNodesPageQuery: SharedNodesPageQuery,
    private readonly trashPageQuery: TrashPageQuery,
    private readonly nodeAccessService: NodeAccessService,
    private readonly hiddenParentsService: HiddenParentsService,
  ) {}

  getNode(userId: string, nodeId: string): Promise<Node> {
    return this.dataSource.transaction('REPEATABLE READ', async (manager) => {
      const { node } = await this.requireVisibleNode(manager, userId, nodeId);

      await this.hiddenParentsService.hide(manager, userId, [node]);

      return node;
    });
  }

  listSection(userId: string, query: SectionQueryDto): Promise<NodePage> {
    switch (query.section) {
      case NodeSection.MyFiles:
        return this.folderContentsService.list(
          this.dataSource.manager,
          { containerId: userId },
          query,
        );

      case NodeSection.SharedWithMe:
        return this.listSharedNodes(userId, query);

      case NodeSection.Trash:
        return this.listTrash(userId, query);
    }
  }

  /**
   * Whoever sees a folder sees everything inside it. In trash, owners see only
   * their own items.
   */
  listFolder(
    userId: string,
    folderId: string,
    page: PageQueryDto,
  ): Promise<NodePage> {
    return this.dataSource.transaction('REPEATABLE READ', async (manager) => {
      const { node, isInTrash } = await this.requireVisibleNode(
        manager,
        userId,
        folderId,
      );
      this.nodeAccessService.assertFolder(node);

      return this.folderContentsService.list(
        manager,
        { containerId: node.id, ownerId: isInTrash ? userId : undefined },
        page,
      );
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

  private listSharedNodes(
    userId: string,
    { cursor, limit }: PageQueryDto,
  ): Promise<NodePage> {
    return this.dataSource.transaction('REPEATABLE READ', async (manager) => {
      const rows = await this.sharedNodesPageQuery.execute(
        manager,
        userId,
        cursor ? decodeTimeCursor(cursor) : undefined,
        limit + 1,
      );

      await this.hiddenParentsService.hide(manager, userId, rows);

      return createNodePage(rows, limit, ({ sharedAt, id }) => [
        sharedAt.toISOString(),
        id,
      ]);
    });
  }

  private async listTrash(
    userId: string,
    { cursor, limit }: PageQueryDto,
  ): Promise<NodePage> {
    const rows = await this.trashPageQuery.execute(
      this.dataSource.manager,
      userId,
      cursor ? decodeTimeCursor(cursor) : undefined,
      limit + 1,
    );

    return createNodePage(rows, limit, ({ inTrashSince, id }) => [
      inTrashSince.toISOString(),
      id,
    ]);
  }
}
