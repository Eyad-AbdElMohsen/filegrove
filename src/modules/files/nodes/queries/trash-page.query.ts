import { Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import { MAX_FILE_DEPTH } from '../../data/constants/node-limits.constant.js';
import type { TimePosition } from '../../../../common/types/time-position.type.js';
import type { ListedNode } from '../types/listed-node.type.js';
import type { SectionPageQuery } from '../types/section-page-query.type.js';

@Injectable()
export class TrashPageQuery implements SectionPageQuery {
  /**
   * Lists the user's items in trash, newest first: what they trashed, and what
   * went to trash with a folder that someone else trashed.
   */
  execute(
    manager: EntityManager,
    userId: string,
    after: TimePosition | undefined,
    limit: number,
  ): Promise<ListedNode[]> {
    // An item inside someone else's folder cannot be reached by browsing, so it
    // is listed by itself. What is inside the user's own folders is not. Each
    // walk stops at the nearest folder in trash.
    return manager.query<ListedNode[]>(
      `WITH RECURSIVE "ancestors" AS (
         SELECT "nodes"."id", "parent"."parentId", "parent"."trashedAt",
                1 AS "level"
         FROM "nodes"
         JOIN "nodes" "parent" ON "parent"."id" = "nodes"."parentId"
         WHERE "nodes"."ownerId" = $1
           AND "nodes"."trashedAt" IS NULL
           AND "parent"."ownerId" <> $1
         UNION ALL
         SELECT "ancestors"."id", "parent"."parentId", "parent"."trashedAt",
                "ancestors"."level" + 1
         FROM "ancestors"
         JOIN "nodes" "parent" ON "parent"."id" = "ancestors"."parentId"
         WHERE "ancestors"."trashedAt" IS NULL AND "ancestors"."level" < $5
       ),
       "trash" AS (
         SELECT "id", "trashedAt" AS "listedAt"
         FROM "nodes"
         WHERE "ownerId" = $1 AND "trashedAt" IS NOT NULL
         UNION ALL
         SELECT "id", "trashedAt" FROM "ancestors" WHERE "trashedAt" IS NOT NULL
       )
       SELECT "nodes".*, "listedAt"
       FROM "trash"
       JOIN "nodes" USING ("id")
       WHERE $2::timestamptz IS NULL
          OR ("listedAt", "id") < ($2, $3::uuid)
       ORDER BY "listedAt" DESC, "id" DESC
       LIMIT $4`,
      [userId, after?.time ?? null, after?.id ?? null, limit, MAX_FILE_DEPTH],
    );
  }
}
