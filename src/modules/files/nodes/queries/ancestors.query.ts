import { Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import { MAX_FILE_DEPTH } from '../../data/constants/node-limits.constant.js';
import type { Ancestor } from '../types/node-view.type.js';

@Injectable()
export class AncestorsQuery {
  /** Returns every folder above the node, the nearest first. */
  execute(manager: EntityManager, nodeId: string): Promise<Ancestor[]> {
    return manager.query<Ancestor[]>(
      `WITH RECURSIVE "ancestors" AS (
         SELECT "id", "name", "parentId", 0 AS "distance"
         FROM "nodes"
         WHERE "id" = $1
         UNION ALL
         SELECT "parent"."id", "parent"."name", "parent"."parentId",
                "ancestors"."distance" + 1
         FROM "ancestors"
         JOIN "nodes" "parent" ON "parent"."id" = "ancestors"."parentId"
         WHERE "ancestors"."distance" < $2
       )
       SELECT "id", "name"
       FROM "ancestors"
       WHERE "distance" > 0
       ORDER BY "distance"`,
      [nodeId, MAX_FILE_DEPTH],
    );
  }
}
