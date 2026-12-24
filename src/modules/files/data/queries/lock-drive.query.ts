import { Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';

/**
 * Lets one change at a time touch the tree and grants of a drive, until the
 * transaction ends. Row locks are not enough: two moves can form a cycle
 * together while each one locks different rows. Check permissions after
 * taking the lock, so that no one can revoke them before the change is saved.
 */
@Injectable()
export class LockDriveQuery {
  async execute(manager: EntityManager, treeOwnerId: string): Promise<void> {
    await manager.query(
      `SELECT pg_advisory_xact_lock(hashtextextended('drive:' || $1, 0))`,
      [treeOwnerId],
    );
  }

  /** Locks the drive the node lives in. Does nothing for a missing node. */
  async executeForNode(manager: EntityManager, nodeId: string): Promise<void> {
    await manager.query(
      `SELECT pg_advisory_xact_lock(
         hashtextextended('drive:' || "treeOwnerId"::text, 0)
       )
       FROM "nodes"
       WHERE "id" = $1`,
      [nodeId],
    );
  }
}
