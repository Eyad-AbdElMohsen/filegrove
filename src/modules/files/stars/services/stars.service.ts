import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { DriveLocksService } from '../../data/services/drive-locks.service.js';
import { NodeRole } from '../../permissions/enums/node-role.enum.js';
import { NodeAccessService } from '../../permissions/services/node-access.service.js';
import { NodeStar } from '../entities/node-star.entity.js';

@Injectable()
export class StarsService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly driveLocksService: DriveLocksService,
    private readonly nodeAccessService: NodeAccessService,
  ) {}

  /** Starring twice keeps the first time. */
  add(userId: string, nodeId: string): Promise<void> {
    return this.dataSource.transaction(async (manager) => {
      // Keeps the item from being deleted before the star is saved.
      await this.driveLocksService.lockForNodes(manager, [nodeId]);
      await this.nodeAccessService.requireOwnRole(
        manager,
        userId,
        nodeId,
        NodeRole.Viewer,
      );
      await manager
        .createQueryBuilder()
        .insert()
        .into(NodeStar)
        .values({ userId, nodeId })
        .orIgnore()
        .execute();
    });
  }

  /** Needs no role, so users can clean up after they lost access. */
  async remove(userId: string, nodeId: string): Promise<void> {
    await this.dataSource.manager.delete(NodeStar, { userId, nodeId });
  }
}
