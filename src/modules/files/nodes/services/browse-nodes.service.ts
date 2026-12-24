import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { EntityManager } from 'typeorm';
import type { PageQueryDto } from '../../../../common/dtos/page-query.dto.js';
import type { Node } from '../../data/entities/node.entity.js';
import { FolderPageQuery } from '../../data/queries/folder-page.query.js';
import type { NodeLocation } from '../../data/types/node-location.type.js';
import { NodeRole } from '../../permissions/enums/node-role.enum.js';
import { NodeAccessService } from '../../permissions/services/node-access.service.js';
import type { SectionQueryDto } from '../dtos/section-query.dto.js';
import { NodeSection } from '../enums/node-section.enum.js';
import { SharedNodesPageQuery } from '../queries/shared-nodes-page.query.js';
import type { NodePage } from '../types/node-page.type.js';
import { createNodePage } from '../utilities/create-node-page.utility.js';
import { decodeNodeCursor } from '../utilities/decode-node-cursor.utility.js';
import { decodeSharedNodeCursor } from '../utilities/decode-shared-node-cursor.utility.js';

/**
 * A read that checks a role and then loads data uses REPEATABLE READ, so both
 * steps see the same moment and a change in between cannot leak an item.
 */
@Injectable()
export class BrowseNodesService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly folderPageQuery: FolderPageQuery,
    private readonly sharedNodesPageQuery: SharedNodesPageQuery,
    private readonly nodeAccessService: NodeAccessService,
  ) {}

  getNode(userId: string, nodeId: string): Promise<Node> {
    return this.dataSource.transaction('REPEATABLE READ', (manager) =>
      this.nodeAccessService.requireNode(
        manager,
        userId,
        nodeId,
        NodeRole.Viewer,
      ),
    );
  }

  listSection(userId: string, query: SectionQueryDto): Promise<NodePage> {
    switch (query.section) {
      case NodeSection.MyFiles:
        return this.listLocation(
          this.dataSource.manager,
          { treeOwnerId: userId, parentId: null },
          query,
        );

      case NodeSection.SharedWithMe:
        return this.listSharedNodes(userId, query);
    }
  }

  /** Whoever sees a folder sees everything inside it. */
  listFolder(
    userId: string,
    folderId: string,
    page: PageQueryDto,
  ): Promise<NodePage> {
    return this.dataSource.transaction('REPEATABLE READ', async (manager) => {
      const folder = await this.nodeAccessService.requireFolder(
        manager,
        userId,
        folderId,
        NodeRole.Viewer,
      );

      return this.listLocation(
        manager,
        { treeOwnerId: folder.treeOwnerId, parentId: folder.id },
        page,
      );
    });
  }

  private async listLocation(
    manager: EntityManager,
    location: NodeLocation,
    { cursor, limit }: PageQueryDto,
  ): Promise<NodePage> {
    const rows = await this.folderPageQuery.execute(manager, {
      location,
      after: cursor ? decodeNodeCursor(cursor) : undefined,
      limit: limit + 1,
    });

    return createNodePage(rows, limit, ({ type, name }) => [type, name]);
  }

  private async listSharedNodes(
    userId: string,
    { cursor, limit }: PageQueryDto,
  ): Promise<NodePage> {
    const rows = await this.sharedNodesPageQuery.execute(
      this.dataSource.manager,
      userId,
      cursor ? decodeSharedNodeCursor(cursor) : undefined,
      limit + 1,
    );

    return createNodePage(rows, limit, ({ sharedAt, id }) => [
      sharedAt.toISOString(),
      id,
    ]);
  }
}
