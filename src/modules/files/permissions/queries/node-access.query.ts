import { Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import { MAX_FILE_DEPTH } from '../../data/constants/node-limits.constant.js';
import type { MemberPageRequest } from '../types/member-page-request.type.js';
import type { NodeAccessFilter } from '../types/node-access-filter.type.js';
import type { NodeAccess } from '../types/node-access.type.js';
import type { Sharer } from '../types/sharer.type.js';

// Walks up from all nodes together, so many nodes still cost one query.
const ACCESS_SQL = `WITH RECURSIVE "ancestors" AS (
  SELECT "id" AS "nodeId", "id" AS "sourceNodeId", "parentId", "ownerId",
         "treeOwnerId", "trashedAt", 0 AS "distance"
  FROM "nodes"
  WHERE "id" = ANY($1::uuid[])
  UNION ALL
  SELECT "ancestors"."nodeId", "parent"."id", "parent"."parentId",
         "parent"."ownerId", "parent"."treeOwnerId", "parent"."trashedAt",
         "ancestors"."distance" + 1
  FROM "ancestors"
  JOIN "nodes" "parent" ON "parent"."id" = "ancestors"."parentId"
  WHERE "ancestors"."distance" < $3
),
"trashed" AS (
  SELECT "nodeId" FROM "ancestors" WHERE "trashedAt" IS NOT NULL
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
       "nodeId", "userId", "role", "sourceNodeId", "isFromOwnership",
       "nodeId" IN (SELECT "nodeId" FROM "trashed") AS "isInTrash"
FROM "candidates"
WHERE (
    $2::uuid[] IS NULL
    OR ("nodeId", "userId") IN (
      SELECT * FROM unnest($1::uuid[], $2::uuid[])
    )
  )
  AND ($4::uuid IS NULL OR "userId" > $4)
  AND (
    "role" = 'owner'
    OR "nodeId" NOT IN (SELECT "nodeId" FROM "trashed")
  )
ORDER BY "nodeId", "userId", "isFromOwnership" DESC, "distance"
LIMIT $5`;

/**
 * The only place that decides roles:
 * 1. The owner of a node is its owner, wherever it lives.
 * 2. The owner of the drive or of a folder above it is an editor.
 * 3. Otherwise the nearest grant wins, even when it gives a lower role.
 * 4. In trash, only the owner of the node itself keeps access.
 */
@Injectable()
export class NodeAccessQuery {
  /** Returns the access of one user. Nodes without access have no row. */
  findForUser(
    manager: EntityManager,
    nodeIds: string[],
    userId: string,
  ): Promise<NodeAccess[]> {
    return this.execute(manager, {
      nodeIds,
      userIds: nodeIds.map(() => userId),
    });
  }

  /** Returns the access of each sharer on their own node, where they have any. */
  findForSharers(
    manager: EntityManager,
    sharers: Sharer[],
  ): Promise<NodeAccess[]> {
    return this.execute(manager, {
      nodeIds: sharers.map(({ nodeId }) => nodeId),
      userIds: sharers.map(({ userId }) => userId),
    });
  }

  /** Returns everyone who can reach the node, sorted by user id. */
  findForEveryone(
    manager: EntityManager,
    nodeId: string,
    page: MemberPageRequest,
  ): Promise<NodeAccess[]> {
    return this.execute(manager, { nodeIds: [nodeId], ...page });
  }

  /** Counts users who would lose access if the nodes left their folders. */
  async countUsersWithoutOwnAccess(
    manager: EntityManager,
    nodeIds: string[],
  ): Promise<number> {
    const [row] = await manager.query<[{ userCount: number }]>(
      `SELECT count(DISTINCT "userId") AS "userCount"
       FROM (${ACCESS_SQL}) AS "access"
       WHERE "role" <> 'owner'
         AND NOT EXISTS (
           SELECT 1
           FROM "nodeGrants"
           WHERE "nodeGrants"."nodeId" = "access"."nodeId"
             AND "nodeGrants"."userId" = "access"."userId"
         )`,
      [nodeIds, null, MAX_FILE_DEPTH, null, null],
    );

    return row.userCount;
  }

  private execute(
    manager: EntityManager,
    { nodeIds, userIds, afterUserId, limit }: NodeAccessFilter,
  ): Promise<NodeAccess[]> {
    return manager.query<NodeAccess[]>(ACCESS_SQL, [
      nodeIds,
      userIds ?? null,
      MAX_FILE_DEPTH,
      afterUserId ?? null,
      limit ?? null,
    ]);
  }
}
