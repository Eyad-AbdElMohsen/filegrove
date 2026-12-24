import { Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import type { PageQueryDto } from '../../../../common/dtos/page-query.dto.js';
import { FolderPageQuery } from '../../data/queries/folder-page.query.js';
import type { FolderPageRequest } from '../../data/types/folder-page-request.type.js';
import type { NodePage } from '../types/node-page.type.js';
import { createNodePage } from '../utilities/create-node-page.utility.js';
import { decodeNodeCursor } from '../utilities/decode-node-cursor.utility.js';

/** Lists a folder or a drive root. The caller checks the permission first. */
@Injectable()
export class FolderContentsService {
  constructor(private readonly folderPageQuery: FolderPageQuery) {}

  async list(
    manager: EntityManager,
    container: Pick<FolderPageRequest, 'containerId' | 'ownerId'>,
    { cursor, limit }: PageQueryDto,
  ): Promise<NodePage> {
    const rows = await this.folderPageQuery.execute(manager, {
      ...container,
      after: cursor ? decodeNodeCursor(cursor) : undefined,
      limit: limit + 1,
    });

    return createNodePage(rows, limit, ({ type, name }) => [type, name]);
  }
}
