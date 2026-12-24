import { Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import { NodeRecent } from '../entities/node-recent.entity.js';

@Injectable()
export class RecentsService {
  /** Puts the file at the top of the user's recent section. */
  async record(
    manager: EntityManager,
    userId: string,
    nodeId: string,
  ): Promise<void> {
    await manager.upsert(NodeRecent, { userId, nodeId, usedAt: new Date() }, [
      'userId',
      'nodeId',
    ]);
  }
}
