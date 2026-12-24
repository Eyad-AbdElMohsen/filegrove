import { Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import { MAX_FILE_DEPTH } from '../../data/constants/node-limits.constant.js';
import type { LinkSetting } from '../types/link-setting.type.js';

@Injectable()
export class LinkSettingsQuery {
  /** Returns every link setting on the nodes and on the folders above them. */
  execute(manager: EntityManager, nodeIds: string[]): Promise<LinkSetting[]> {
    // Walks up from all nodes together, so many nodes still cost one query.
    return manager.query<LinkSetting[]>(
      `WITH RECURSIVE "ancestors" AS (
         SELECT "id" AS "nodeId", "id" AS "sourceNodeId", "parentId",
                "linkAccess", "linkAccessSetById", 1 AS "step"
         FROM "nodes"
         WHERE "id" = ANY($1::uuid[])
         UNION ALL
         SELECT "ancestors"."nodeId", "parent"."id", "parent"."parentId",
                "parent"."linkAccess", "parent"."linkAccessSetById",
                "ancestors"."step" + 1
         FROM "ancestors"
         JOIN "nodes" "parent" ON "parent"."id" = "ancestors"."parentId"
         WHERE "ancestors"."step" < $2
       )
       SELECT "nodeId", "sourceNodeId", "linkAccess" AS "role",
              "linkAccessSetById" AS "setById"
       FROM "ancestors"
       WHERE "linkAccess" IS NOT NULL
         AND "nodeId" NOT IN (
           SELECT "ancestors"."nodeId"
           FROM "ancestors"
           JOIN "nodes" ON "nodes"."id" = "ancestors"."sourceNodeId"
           WHERE "nodes"."trashedAt" IS NOT NULL
         )
       ORDER BY "nodeId", "step"`,
      [nodeIds, MAX_FILE_DEPTH],
    );
  }
}
