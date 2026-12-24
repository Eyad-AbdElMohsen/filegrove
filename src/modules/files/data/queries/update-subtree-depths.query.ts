import { Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import {
  MAX_FILE_DEPTH,
  MAX_FOLDER_DEPTH,
} from '../constants/node-limits.constant.js';

@Injectable()
export class UpdateSubtreeDepthsQuery {
  /**
   * Gives the roots the new depth and shifts everything below them. Returns
   * false, and changes nothing, when any node would end up too deep.
   */
  async execute(
    manager: EntityManager,
    rootIds: string[],
    rootDepth: number,
  ): Promise<boolean> {
    // One walk both checks the limit and feeds the update. It stops one level
    // past the limit, which is enough to know that the limit is broken.
    const [row] = await manager.query<[{ fits: boolean }]>(
      `WITH RECURSIVE "subtree" AS (
         SELECT "id", "type", $2::integer AS "newDepth"
         FROM "nodes"
         WHERE "id" = ANY($1::uuid[])
         UNION ALL
         SELECT "child"."id", "child"."type", "subtree"."newDepth" + 1
         FROM "subtree"
         JOIN "nodes" "child" ON "child"."parentId" = "subtree"."id"
         WHERE "subtree"."newDepth" <= $3
       ),
       "check" AS (
         SELECT NOT EXISTS (
           SELECT 1
           FROM "subtree"
           WHERE "newDepth" > CASE "type" WHEN 'folder' THEN $4 ELSE $3 END
         ) AS "fits"
       ),
       "update" AS (
         UPDATE "nodes"
         SET "depth" = "subtree"."newDepth"
         FROM "subtree", "check"
         WHERE "nodes"."id" = "subtree"."id"
           AND "nodes"."depth" <> "subtree"."newDepth"
           AND "check"."fits"
       )
       SELECT "fits" FROM "check"`,
      [rootIds, rootDepth, MAX_FILE_DEPTH, MAX_FOLDER_DEPTH],
    );

    return row.fits;
  }
}
