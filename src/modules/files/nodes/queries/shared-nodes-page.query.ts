import { Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import type { SharedNodePosition } from '../types/shared-node-position.type.js';
import type { SharedNode } from '../types/shared-node.type.js';

@Injectable()
export class SharedNodesPageQuery {
  /** Lists what others shared directly with the user, newest first. */
  execute(
    manager: EntityManager,
    userId: string,
    after: SharedNodePosition | undefined,
    limit: number,
  ): Promise<SharedNode[]> {
    // The user's own items can keep an old grant, so they are left out.
    return manager.query<SharedNode[]>(
      `SELECT "nodes".*, "nodeGrants"."createdAt" AS "sharedAt"
       FROM "nodeGrants"
       JOIN "nodes" ON "nodes"."id" = "nodeGrants"."nodeId"
       WHERE "nodeGrants"."userId" = $1
         AND "nodes"."ownerId" <> $1
         AND "nodes"."treeOwnerId" <> $1
         AND (
           $2::timestamptz IS NULL
           OR ("nodeGrants"."createdAt", "nodeGrants"."nodeId") < ($2, $3::uuid)
         )
       ORDER BY "nodeGrants"."createdAt" DESC, "nodeGrants"."nodeId" DESC
       LIMIT $4`,
      [userId, after?.sharedAt ?? null, after?.nodeId ?? null, limit],
    );
  }
}
