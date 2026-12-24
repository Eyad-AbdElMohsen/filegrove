import { Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import { MAX_FILE_DEPTH } from '../../data/constants/node-limits.constant.js';
import type { SharedNode } from '../types/shared-node.type.js';
import type { TimePosition } from '../types/time-position.type.js';

@Injectable()
export class SharedNodesPageQuery {
  /** Lists what others shared directly with the user, newest first. */
  execute(
    manager: EntityManager,
    userId: string,
    after: TimePosition | undefined,
    limit: number,
  ): Promise<SharedNode[]> {
    // The user's own items can keep an old grant, so they are left out. The
    // trash check walks up from one row at a time and stops with the page.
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
         AND NOT EXISTS (
           WITH RECURSIVE "ancestors" AS (
             SELECT "nodes"."parentId", "nodes"."trashedAt", 1 AS "level"
             UNION ALL
             SELECT "parent"."parentId", "parent"."trashedAt",
                    "ancestors"."level" + 1
             FROM "ancestors"
             JOIN "nodes" "parent" ON "parent"."id" = "ancestors"."parentId"
             WHERE "ancestors"."level" < $5
           )
           SELECT 1 FROM "ancestors" WHERE "trashedAt" IS NOT NULL
         )
       ORDER BY "nodeGrants"."createdAt" DESC, "nodeGrants"."nodeId" DESC
       LIMIT $4`,
      [
        userId,
        after?.time ?? null,
        after?.nodeId ?? null,
        limit,
        MAX_FILE_DEPTH,
      ],
    );
  }
}
