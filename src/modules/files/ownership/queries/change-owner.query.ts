import { Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';

@Injectable()
export class ChangeOwnerQuery {
  /**
   * Gives the items of one user in these drives to another user. The items stay
   * where they are. Their open invitations end, and the old owner loses the
   * grants they may have on them.
   */
  async execute(
    manager: EntityManager,
    fromUserId: string,
    toUserId: string,
    treeOwnerIds: string[],
  ): Promise<void> {
    await manager.query(
      `WITH "changed" AS (
         UPDATE "nodes"
         SET "ownerId" = $2
         WHERE "ownerId" = $1 AND "treeOwnerId" = ANY($3::uuid[])
         RETURNING "id"
       ),
       "deletedInvitations" AS (
         DELETE FROM "ownershipInvitations"
         WHERE "nodeId" IN (SELECT "id" FROM "changed")
       )
       DELETE FROM "nodeGrants"
       WHERE "userId" = $1 AND "nodeId" IN (SELECT "id" FROM "changed")`,
      [fromUserId, toUserId, treeOwnerIds],
    );
  }
}
