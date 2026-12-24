import { Injectable } from '@nestjs/common';
import { DataSource, In } from 'typeorm';
import type { EntityManager } from 'typeorm';
import { encodeCursor } from '../../../../common/utilities/encode-cursor.utility.js';
import { Node } from '../../data/entities/node.entity.js';
import { NodeAccessQuery } from '../../permissions/queries/node-access.query.js';
import { HiddenParentsService } from '../../permissions/services/hidden-parents.service.js';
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
    private readonly nodeAccessQuery: NodeAccessQuery,
    private readonly hiddenParentsService: HiddenParentsService,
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

      const files = await this.addLocations(manager, userId, nodes);
      await this.hiddenParentsService.hide(manager, userId, nodes);

      return {
        files,
        nextCursor:
          rows.length > limit && lastNode
            ? encodeCursor([String(lastNode.sizeBytes), lastNode.id])
            : null,
      };
    });
  }

  private async addLocations(
    manager: EntityManager,
    userId: string,
    nodes: Node[],
  ): Promise<StoredFile[]> {
    const parentIds = nodes.flatMap(({ parentId }) => parentId ?? []);
    const accesses = await this.nodeAccessQuery.findForUser(
      manager,
      [...new Set([...nodes.map(({ id }) => id), ...parentIds])],
      userId,
    );
    const visibleIds = new Set(accesses.map(({ nodeId }) => nodeId));
    const trashedIds = new Set(
      accesses.flatMap(({ nodeId, isInTrash }) => (isInTrash ? nodeId : [])),
    );
    const folders = await manager.find(Node, {
      select: { id: true, name: true },
      where: { id: In(parentIds.filter((id) => visibleIds.has(id))) },
    });
    const folderNames = new Map(folders.map(({ id, name }) => [id, name]));

    return nodes.map((node) => ({
      node,
      folderName: folderNames.get(node.parentId ?? '') ?? null,
      isInOwnDrive: node.treeOwnerId === userId,
      isInTrash: trashedIds.has(node.id),
    }));
  }
}
