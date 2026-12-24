import { Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import { MAX_FILE_DEPTH } from '../constants/node-limits.constant.js';

@Injectable()
export class RelatedDrivesQuery {
  /** Returns the owners of the drives the nodes live in. */
  async findForNodes(
    manager: EntityManager,
    nodeIds: string[],
  ): Promise<string[]> {
    const rows = await manager.query<{ treeOwnerId: string }[]>(
      `SELECT DISTINCT "treeOwnerId" FROM "nodes" WHERE "id" = ANY($1::uuid[])`,
      [nodeIds],
    );

    return rows.map(({ treeOwnerId }) => treeOwnerId);
  }

  /** Returns the owners of the drives where the user owns something. */
  async findForOwner(
    manager: EntityManager,
    ownerId: string,
  ): Promise<string[]> {
    const rows = await manager.query<{ treeOwnerId: string }[]>(
      `SELECT DISTINCT "treeOwnerId" FROM "nodes" WHERE "ownerId" = $1`,
      [ownerId],
    );

    return rows.map(({ treeOwnerId }) => treeOwnerId);
  }

  /** Also returns the owners of the nodes themselves. */
  async findForNodesAndOwners(
    manager: EntityManager,
    nodeIds: string[],
  ): Promise<string[]> {
    const rows = await manager.query<{ userId: string }[]>(
      `SELECT "treeOwnerId" AS "userId" FROM "nodes" WHERE "id" = ANY($1::uuid[])
       UNION
       SELECT "ownerId" FROM "nodes" WHERE "id" = ANY($1::uuid[])`,
      [nodeIds],
    );

    return rows.map(({ userId }) => userId);
  }

  /** Also returns the owner of every item inside the nodes. */
  async findForSubtrees(
    manager: EntityManager,
    nodeIds: string[],
  ): Promise<string[]> {
    const rows = await manager.query<{ userId: string }[]>(
      `WITH RECURSIVE "subtree" AS (
         SELECT "id", "treeOwnerId", "ownerId", 1 AS "level"
         FROM "nodes"
         WHERE "id" = ANY($1::uuid[])
         UNION ALL
         SELECT "child"."id", "child"."treeOwnerId", "child"."ownerId",
                "subtree"."level" + 1
         FROM "subtree"
         JOIN "nodes" "child" ON "child"."parentId" = "subtree"."id"
         WHERE "subtree"."level" < $2
       )
       SELECT "treeOwnerId" AS "userId" FROM "subtree"
       UNION
       SELECT "ownerId" FROM "subtree"`,
      [nodeIds, MAX_FILE_DEPTH],
    );

    return rows.map(({ userId }) => userId);
  }
}
