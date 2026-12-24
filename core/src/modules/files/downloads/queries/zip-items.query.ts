import { Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import { MAX_FILE_DEPTH } from '../../data/constants/node-limits.constant.js';
import type { ZipItem } from '../types/zip-item.type.js';

@Injectable()
export class ZipItemsQuery {
  /**
   * Returns the nodes and everything inside them outside trash, folders before
   * their contents. The inner limit stops the walk through a huge folder.
   */
  execute(
    manager: EntityManager,
    nodeIds: string[],
    limit: number,
  ): Promise<ZipItem[]> {
    // An item picked together with a folder above it comes with that folder, so
    // it is not taken again by itself.
    return manager.query<ZipItem[]>(
      `WITH RECURSIVE "ancestors" AS (
         SELECT "id" AS "nodeId", "parentId", 1 AS "level"
         FROM "nodes"
         WHERE "id" = ANY($1::uuid[])
         UNION ALL
         SELECT "ancestors"."nodeId", "parent"."parentId",
                "ancestors"."level" + 1
         FROM "ancestors"
         JOIN "nodes" "parent" ON "parent"."id" = "ancestors"."parentId"
         WHERE "ancestors"."level" < $2
       ),
       "subtree" AS (
         SELECT "id", NULL::uuid AS "parentId", "type", "name", "fileId",
                "sizeBytes", "updatedAt", 1 AS "level"
         FROM "nodes"
         WHERE "id" = ANY($1::uuid[])
           AND "id" NOT IN (
             SELECT "nodeId" FROM "ancestors" WHERE "parentId" = ANY($1::uuid[])
           )
         UNION ALL
         SELECT "child"."id", "child"."parentId", "child"."type",
                "child"."name", "child"."fileId", "child"."sizeBytes",
                "child"."updatedAt", "subtree"."level" + 1
         FROM "subtree"
         JOIN "nodes" "child" ON "child"."parentId" = "subtree"."id"
         WHERE "child"."trashedAt" IS NULL AND "subtree"."level" < $2
       )
       SELECT "id", "parentId", "type", "name", "fileId", "sizeBytes",
              "updatedAt"
       FROM (SELECT * FROM "subtree" LIMIT $3) AS "items"
       ORDER BY "level", "type" DESC, "name", "id"`,
      [nodeIds, MAX_FILE_DEPTH, limit],
    );
  }
}
