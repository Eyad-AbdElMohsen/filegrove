import { Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import { MAX_FILE_DEPTH } from '../../data/constants/node-limits.constant.js';

@Injectable()
export class SubtreeSizeQuery {
  /** Counts the nodes and everything inside them, without items in trash. */
  async execute(manager: EntityManager, nodeIds: string[]): Promise<number> {
    // DISTINCT, because a request can name a folder and an item inside it.
    const [row] = await manager.query<[{ itemCount: number }]>(
      `WITH RECURSIVE "subtree" AS (
         SELECT "id", 1 AS "level"
         FROM "nodes"
         WHERE "id" = ANY($1::uuid[])
         UNION ALL
         SELECT "child"."id", "subtree"."level" + 1
         FROM "subtree"
         JOIN "nodes" "child" ON "child"."parentId" = "subtree"."id"
         WHERE "child"."trashedAt" IS NULL AND "subtree"."level" < $2
       )
       SELECT count(DISTINCT "id") AS "itemCount" FROM "subtree"`,
      [nodeIds, MAX_FILE_DEPTH],
    );

    return row.itemCount;
  }
}
