import { Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import { MAX_FILE_DEPTH } from '../../data/constants/node-limits.constant.js';
import type { MemberPageRequest } from '../types/member-page-request.type.js';
import type { NodeAccessFilter } from '../types/node-access-filter.type.js';
import type { NodeAccess } from '../types/node-access.type.js';

/**
 * The only place that decides roles:
 * 1. The owner of a node is its owner, wherever it lives.
 * 2. The owner of the drive or of a folder above it is an editor.
 * 3. Otherwise the nearest grant wins, even when it gives a lower role.
 */
@Injectable()
export class NodeAccessQuery {
  /** Returns the access of one user. Nodes without access have no row. */
  findForUser(
    manager: EntityManager,
    nodeIds: string[],
    userId: string,
  ): Promise<NodeAccess[]> {
    return this.execute(manager, { nodeIds, userId });
  }

  /** Returns everyone who can reach the node, sorted by user id. */
  findForEveryone(
    manager: EntityManager,
    nodeId: string,
    page: MemberPageRequest,
  ): Promise<NodeAccess[]> {
    return this.execute(manager, { nodeIds: [nodeId], ...page });
  }

  private execute(
    manager: EntityManager,
    { nodeIds, userId, afterUserId, limit }: NodeAccessFilter,
  ): Promise<NodeAccess[]> {
    // Walks up from all nodes together, so many nodes still cost one query.
    return manager.query<NodeAccess[]>(
      `WITH RECURSIVE "ancestors" AS (
         SELECT "id" AS "nodeId", "id" AS "sourceNodeId", "parentId", "ownerId",
                "treeOwnerId", 0 AS "distance"
         FROM "nodes"
         WHERE "id" = ANY($1::uuid[])
         UNION ALL
         SELECT "ancestors"."nodeId", "parent"."id", "parent"."parentId",
                "parent"."ownerId", "parent"."treeOwnerId",
                "ancestors"."distance" + 1
         FROM "ancestors"
         JOIN "nodes" "parent" ON "parent"."id" = "ancestors"."parentId"
         WHERE "ancestors"."distance" < $3
       ),
       "candidates" AS (
         SELECT "nodeId", "ownerId" AS "userId",
                CASE "distance" WHEN 0 THEN 'owner' ELSE 'editor' END AS "role",
                "sourceNodeId", "distance", true AS "isFromOwnership"
         FROM "ancestors"
         UNION ALL
         SELECT "nodeId", "treeOwnerId", 'editor', "sourceNodeId", "distance",
                true
         FROM "ancestors"
         WHERE "parentId" IS NULL AND "treeOwnerId" <> "ownerId"
         UNION ALL
         SELECT "ancestors"."nodeId", "nodeGrants"."userId", "nodeGrants"."role",
                "sourceNodeId", "distance", false
         FROM "ancestors"
         JOIN "nodeGrants" ON "nodeGrants"."nodeId" = "sourceNodeId"
       )
       SELECT DISTINCT ON ("nodeId", "userId")
              "nodeId", "userId", "role", "sourceNodeId", "isFromOwnership"
       FROM "candidates"
       WHERE ($2::uuid IS NULL OR "userId" = $2)
         AND ($4::uuid IS NULL OR "userId" > $4)
       ORDER BY "nodeId", "userId", "isFromOwnership" DESC, "distance"
       LIMIT $5`,
      [
        nodeIds,
        userId ?? null,
        MAX_FILE_DEPTH,
        afterUserId ?? null,
        limit ?? null,
      ],
    );
  }
}
