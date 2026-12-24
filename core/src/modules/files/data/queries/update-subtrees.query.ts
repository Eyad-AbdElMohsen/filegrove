import { Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import {
  MAX_FILE_DEPTH,
  MAX_FOLDER_DEPTH,
} from '../constants/node-limits.constant.js';
import type { NodePlacement } from '../types/node-placement.type.js';

@Injectable()
export class UpdateSubtreesQuery {
  /**
   * Gives the placed nodes their new depth, and passes depth and drive on to
   * everything below them. Returns false, and changes nothing, when any node
   * would end up too deep. The new parents must be saved first.
   */
  async execute(
    manager: EntityManager,
    placements: NodePlacement[],
  ): Promise<boolean> {
    // One walk both checks the limit and feeds the update. It stops one level
    // past the limit, which is enough to know that the limit is broken.
    const [row] = await manager.query<[{ fits: boolean }]>(
      `WITH RECURSIVE "subtree" AS (
         SELECT "id", "type", "nodes"."treeOwnerId", "root"."depth" AS "newDepth"
         FROM unnest($1::uuid[], $2::integer[]) AS "root" ("id", "depth")
         JOIN "nodes" USING ("id")
         UNION ALL
         SELECT "child"."id", "child"."type", "subtree"."treeOwnerId",
                "subtree"."newDepth" + 1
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
         SET "depth" = "subtree"."newDepth",
             "treeOwnerId" = "subtree"."treeOwnerId"
         FROM "subtree", "check"
         WHERE "nodes"."id" = "subtree"."id"
           AND ("nodes"."depth", "nodes"."treeOwnerId")
             <> ("subtree"."newDepth", "subtree"."treeOwnerId")
           AND "check"."fits"
       )
       SELECT "fits" FROM "check"`,
      [
        placements.map(({ id }) => id),
        placements.map(({ depth }) => depth),
        MAX_FILE_DEPTH,
        MAX_FOLDER_DEPTH,
      ],
    );

    return row.fits;
  }
}
