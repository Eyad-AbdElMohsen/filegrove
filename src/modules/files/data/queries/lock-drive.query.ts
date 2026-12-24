import { Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';

@Injectable()
export class LockDriveQuery {
  /**
   * Lets one change at a time touch the shape of a drive, until the transaction
   * ends. Row locks are not enough: two moves can form a cycle together while
   * each one locks different rows.
   */
  async execute(manager: EntityManager, treeOwnerId: string): Promise<void> {
    await manager.query(
      `SELECT pg_advisory_xact_lock(hashtextextended('drive:' || $1, 0))`,
      [treeOwnerId],
    );
  }
}
