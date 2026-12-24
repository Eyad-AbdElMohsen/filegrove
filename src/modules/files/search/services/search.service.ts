import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { NodePage } from '../../nodes/types/node-page.type.js';
import { createNodePage } from '../../nodes/utilities/create-node-page.utility.js';
import { HiddenParentsService } from '../../permissions/services/hidden-parents.service.js';
import type { SearchQueryDto } from '../dtos/search-query.dto.js';
import { SearchNodesQuery } from '../queries/search-nodes.query.js';
import { createContainsPattern } from '../utilities/create-contains-pattern.utility.js';
import { decodeNameCursor } from '../utilities/decode-name-cursor.utility.js';

@Injectable()
export class SearchService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly searchNodesQuery: SearchNodesQuery,
    private readonly hiddenParentsService: HiddenParentsService,
  ) {}

  /** Leaves out trash, and items that are open only by link. */
  search(
    userId: string,
    { name, cursor, limit }: SearchQueryDto,
  ): Promise<NodePage> {
    return this.dataSource.transaction('REPEATABLE READ', async (manager) => {
      const nodes = await this.searchNodesQuery.execute(
        manager,
        userId,
        createContainsPattern(name),
        cursor ? decodeNameCursor(cursor) : undefined,
        limit + 1,
      );

      await this.hiddenParentsService.hide(manager, userId, nodes);

      return createNodePage(nodes, limit, (node) => [node.name, node.id]);
    });
  }
}
