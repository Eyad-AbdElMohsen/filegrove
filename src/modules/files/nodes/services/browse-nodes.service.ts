import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { PageQueryDto } from '../../../../common/dtos/page-query.dto.js';
import { encodeCursor } from '../../../../common/utilities/encode-cursor.utility.js';
import type { Node } from '../../data/entities/node.entity.js';
import { FolderPageQuery } from '../../data/queries/folder-page.query.js';
import type { NodeLocation } from '../../data/types/node-location.type.js';
import type { NodePage } from '../types/node-page.type.js';
import { decodeNodeCursor } from '../utilities/decode-node-cursor.utility.js';
import { NodeLookupService } from './node-lookup.service.js';

@Injectable()
export class BrowseNodesService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly folderPageQuery: FolderPageQuery,
    private readonly nodeLookupService: NodeLookupService,
  ) {}

  getNode(userId: string, nodeId: string): Promise<Node> {
    return this.nodeLookupService.getNode(
      this.dataSource.manager,
      userId,
      nodeId,
    );
  }

  listDriveRoot(userId: string, page: PageQueryDto): Promise<NodePage> {
    return this.listLocation({ treeOwnerId: userId, parentId: null }, page);
  }

  async listFolder(
    userId: string,
    folderId: string,
    page: PageQueryDto,
  ): Promise<NodePage> {
    const folder = await this.nodeLookupService.getFolder(
      this.dataSource.manager,
      userId,
      folderId,
    );

    return this.listLocation(
      { treeOwnerId: folder.treeOwnerId, parentId: folder.id },
      page,
    );
  }

  private async listLocation(
    location: NodeLocation,
    { cursor, limit }: PageQueryDto,
  ): Promise<NodePage> {
    // One extra row tells whether another page follows.
    const rows = await this.folderPageQuery.execute(this.dataSource.manager, {
      location,
      after: cursor ? decodeNodeCursor(cursor) : undefined,
      limit: limit + 1,
    });
    const nodes = rows.slice(0, limit);
    const lastNode = nodes.at(-1);
    const hasNextPage = rows.length > limit;

    return {
      nodes,
      nextCursor:
        hasNextPage && lastNode
          ? encodeCursor([lastNode.type, lastNode.name])
          : null,
    };
  }
}
