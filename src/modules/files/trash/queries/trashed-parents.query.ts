import { Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import { MAX_FILE_DEPTH } from '../../data/constants/node-limits.constant.js';
import type { TrashedParent } from '../types/trashed-parent.type.js';

@Injectable()
export class TrashedParentsQuery {
  /**
   * Returns the nearest folder above each node that would keep it in trash.
   * Folders in the same request are restored too, so they do not count.
   */
  async execute(
    manager: EntityManager,
    nodeIds: string[],
  ): Promise<TrashedParent[]> {
    // Each walk stops at the first folder that decides the answer.
    return manager.query<TrashedParent[]>(
      `WITH RECURSIVE "ancestors" AS (
         SELECT "nodes"."id" AS "nodeId", "parent"."id" AS "folderId",
                "parent"."parentId", "parent"."ownerId", "parent"."trashedAt",
                1 AS "distance"
         FROM "nodes"
         JOIN "nodes" "parent" ON "parent"."id" = "nodes"."parentId"
         WHERE "nodes"."id" = ANY($1::uuid[])
         UNION ALL
         SELECT "ancestors"."nodeId", "parent"."id", "parent"."parentId",
                "parent"."ownerId", "parent"."trashedAt",
                "ancestors"."distance" + 1
         FROM "ancestors"
         JOIN "nodes" "parent" ON "parent"."id" = "ancestors"."parentId"
         WHERE "ancestors"."trashedAt" IS NULL
           AND "ancestors"."folderId" <> ALL($1::uuid[])
           AND "ancestors"."distance" < $2
       )
       SELECT "nodeId", "folderId", "ownerId"
       FROM "ancestors"
       WHERE "trashedAt" IS NOT NULL AND "folderId" <> ALL($1::uuid[])`,
      [nodeIds, MAX_FILE_DEPTH],
    );
  }
}
