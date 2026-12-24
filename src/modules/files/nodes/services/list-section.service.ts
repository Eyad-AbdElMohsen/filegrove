import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { EntityManager } from 'typeorm';
import type { PageQueryDto } from '../../../../common/dtos/page-query.dto.js';
import { decodeTimeCursor } from '../../../../common/utilities/decode-time-cursor.utility.js';
import type { SectionQueryDto } from '../dtos/section-query.dto.js';
import { NodeSection } from '../enums/node-section.enum.js';
import { RecentNodesPageQuery } from '../queries/recent-nodes-page.query.js';
import { SharedNodesPageQuery } from '../queries/shared-nodes-page.query.js';
import { StarredNodesPageQuery } from '../queries/starred-nodes-page.query.js';
import { TrashPageQuery } from '../queries/trash-page.query.js';
import type { NodePage } from '../types/node-page.type.js';
import type { NodeViewPage } from '../types/node-view.type.js';
import type { SectionPageQuery } from '../types/section-page-query.type.js';
import { createNodePage } from '../utilities/create-node-page.utility.js';
import { FolderContentsService } from './folder-contents.service.js';
import { NodeViewsService } from './node-views.service.js';

/** Lists the sections in the sidebar. Storage has its own page. */
@Injectable()
export class ListSectionService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly folderContentsService: FolderContentsService,
    private readonly recentNodesPageQuery: RecentNodesPageQuery,
    private readonly sharedNodesPageQuery: SharedNodesPageQuery,
    private readonly starredNodesPageQuery: StarredNodesPageQuery,
    private readonly trashPageQuery: TrashPageQuery,
    private readonly nodeViewsService: NodeViewsService,
  ) {}

  list(userId: string, query: SectionQueryDto): Promise<NodeViewPage> {
    return this.dataSource.transaction('REPEATABLE READ', async (manager) => {
      const page = await this.listNodes(manager, userId, query);

      return this.nodeViewsService.createPage(manager, userId, page);
    });
  }

  private listNodes(
    manager: EntityManager,
    userId: string,
    query: SectionQueryDto,
  ): Promise<NodePage> {
    switch (query.section) {
      case NodeSection.MyFiles:
        return this.folderContentsService.list(
          manager,
          { containerId: userId },
          query,
        );

      case NodeSection.Recent:
        return this.listByTime(
          this.recentNodesPageQuery,
          manager,
          userId,
          query,
        );

      case NodeSection.SharedWithMe:
        return this.listByTime(
          this.sharedNodesPageQuery,
          manager,
          userId,
          query,
        );

      case NodeSection.Starred:
        return this.listByTime(
          this.starredNodesPageQuery,
          manager,
          userId,
          query,
        );

      case NodeSection.Trash:
        return this.listByTime(this.trashPageQuery, manager, userId, query);
    }
  }

  private async listByTime(
    sectionPageQuery: SectionPageQuery,
    manager: EntityManager,
    userId: string,
    { cursor, limit }: PageQueryDto,
  ): Promise<NodePage> {
    const rows = await sectionPageQuery.execute(
      manager,
      userId,
      cursor ? decodeTimeCursor(cursor) : undefined,
      limit + 1,
    );

    return createNodePage(rows, limit, ({ listedAt, id }) => [
      listedAt.toISOString(),
      id,
    ]);
  }
}
