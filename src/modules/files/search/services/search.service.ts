import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { NodeViewsService } from '../../nodes/services/node-views.service.js';
import type { NodeViewPage } from '../../nodes/types/node-view.type.js';
import { createNodePage } from '../../nodes/utilities/create-node-page.utility.js';
import type { SearchQueryDto } from '../dtos/search-query.dto.js';
import { SearchNodesQuery } from '../queries/search-nodes.query.js';
import { createContainsPattern } from '../utilities/create-contains-pattern.utility.js';
import { decodeNameCursor } from '../utilities/decode-name-cursor.utility.js';

@Injectable()
export class SearchService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly searchNodesQuery: SearchNodesQuery,
    private readonly nodeViewsService: NodeViewsService,
  ) {}

  /** Leaves out trash, and items that are open only by link. */
  search(
    userId: string,
    { name, cursor, limit }: SearchQueryDto,
  ): Promise<NodeViewPage> {
    return this.dataSource.transaction('REPEATABLE READ', async (manager) => {
      const nodes = await this.searchNodesQuery.execute(
        manager,
        userId,
        createContainsPattern(name),
        cursor ? decodeNameCursor(cursor) : undefined,
        limit + 1,
      );

      return this.nodeViewsService.createPage(
        manager,
        userId,
        createNodePage(nodes, limit, (node) => [node.name, node.id]),
      );
    });
  }
}
