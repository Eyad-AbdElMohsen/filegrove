import { Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import { MAX_FILE_DEPTH } from '../../data/constants/node-limits.constant.js';
import type { Node } from '../../data/entities/node.entity.js';

@Injectable()
export class ForeignItemsQuery {
  /** Returns the topmost items inside the nodes that belong to someone else. */
  execute(manager: EntityManager, nodeIds: string[]): Promise<Node[]> {
    // The walk stays on items of one owner. Whatever is inside a foreign item
    // moves together with it, so there is no need to look further.
    return manager.query<Node[]>(
      `WITH RECURSIVE "owned" AS (
         SELECT "id", "ownerId", 1 AS "level"
         FROM "nodes"
         WHERE "id" = ANY($1::uuid[])
         UNION ALL
         SELECT "child"."id", "child"."ownerId", "owned"."level" + 1
         FROM "owned"
         JOIN "nodes" "child" ON "child"."parentId" = "owned"."id"
         WHERE "child"."ownerId" = "owned"."ownerId"
           AND "child"."id" <> ALL($1::uuid[])
           AND "owned"."level" < $2
       )
       SELECT "child".*
       FROM "owned"
       JOIN "nodes" "child" ON "child"."parentId" = "owned"."id"
       WHERE "child"."ownerId" <> "owned"."ownerId"
         AND "child"."id" <> ALL($1::uuid[])`,
      [nodeIds, MAX_FILE_DEPTH],
    );
  }
}
