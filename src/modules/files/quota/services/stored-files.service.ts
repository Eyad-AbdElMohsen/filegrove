import { Injectable } from '@nestjs/common';
import { DataSource, In } from 'typeorm';
import type { EntityManager } from 'typeorm';
import { encodeCursor } from '../../../../common/utilities/encode-cursor.utility.js';
import { Node } from '../../data/entities/node.entity.js';
import { NodeViewsService } from '../../nodes/services/node-views.service.js';
import type { NodeView } from '../../nodes/types/node-view.type.js';
import type { StoredFilesQueryDto } from '../dtos/stored-files-query.dto.js';
import { StorageUsageQuery } from '../queries/storage-usage.query.js';
import { StoredFilesPageQuery } from '../queries/stored-files-page.query.js';
import type { StorageUsage } from '../types/storage-usage.type.js';
import type { StoredFile, StoredFilePage } from '../types/stored-file.type.js';
import { decodeSizeCursor } from '../utilities/decode-size-cursor.utility.js';

@Injectable()
export class StoredFilesService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly storageUsageQuery: StorageUsageQuery,
    private readonly storedFilesPageQuery: StoredFilesPageQuery,
    private readonly nodeViewsService: NodeViewsService,
  ) {}

  getUsage(userId: string): Promise<StorageUsage> {
    return this.storageUsageQuery.execute(this.dataSource.manager, userId);
  }

  listFiles(
    userId: string,
    { order, cursor, limit }: StoredFilesQueryDto,
  ): Promise<StoredFilePage> {
    const after = cursor ? decodeSizeCursor(cursor) : undefined;

    return this.dataSource.transaction('REPEATABLE READ', async (manager) => {
      const rows = await this.storedFilesPageQuery.execute(
        manager,
        userId,
        order,
        after,
        limit + 1,
      );
      const nodes = rows.slice(0, limit);
      const lastNode = nodes.at(-1);

      const views = await this.nodeViewsService.create(manager, userId, nodes);

      return {
        files: await this.addFolders(manager, views),
        nextCursor:
          rows.length > limit && lastNode
            ? encodeCursor([String(lastNode.sizeBytes), lastNode.id])
            : null,
      };
    });
  }

  private async addFolders(
    manager: EntityManager,
    views: NodeView[],
  ): Promise<StoredFile[]> {
    // Parents the user may not see are already hidden.
    const folders = await manager.find(Node, {
      select: { id: true, name: true },
      where: { id: In(views.flatMap(({ node }) => node.parentId ?? [])) },
    });
    const folderNames = new Map(folders.map(({ id, name }) => [id, name]));

    return views.map((view) => ({
      view,
      folderName: folderNames.get(view.node.parentId ?? '') ?? null,
    }));
  }
}
