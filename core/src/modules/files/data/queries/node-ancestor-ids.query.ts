import { Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import { MAX_FILE_DEPTH } from '../constants/node-limits.constant.js';

@Injectable()
export class NodeAncestorIdsQuery {
  /** Returns the ids of a node and every folder above it. */
  async execute(manager: EntityManager, nodeId: string): Promise<string[]> {
    // Walks up by primary key, so the cost depends on depth, not drive size.
    const rows = await manager.query<{ id: string }[]>(
      `WITH RECURSIVE "ancestors" AS (
         SELECT "id", "parentId", 1 AS "step"
         FROM "nodes"
         WHERE "id" = $1
         UNION ALL
         SELECT "parent"."id", "parent"."parentId", "ancestors"."step" + 1
         FROM "ancestors"
         JOIN "nodes" "parent" ON "parent"."id" = "ancestors"."parentId"
         WHERE "ancestors"."step" < $2
       )
       SELECT "id" FROM "ancestors"`,
      [nodeId, MAX_FILE_DEPTH],
    );

    return rows.map(({ id }) => id);
  }
}
