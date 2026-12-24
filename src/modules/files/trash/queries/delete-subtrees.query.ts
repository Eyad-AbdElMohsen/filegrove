import { Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import { MAX_FILE_DEPTH } from '../../data/constants/node-limits.constant.js';

@Injectable()
export class DeleteSubtreesQuery {
  /**
   * Deletes the nodes and everything inside them, and leaves the bytes of the
   * files to the storage cleanup job.
   */
  async execute(manager: EntityManager, nodeIds: string[]): Promise<void> {
    // One statement, because the parent key is checked when it ends.
    await manager.query(
      `WITH RECURSIVE "subtree" AS (
         SELECT "id", 1 AS "level"
         FROM "nodes"
         WHERE "id" = ANY($1::uuid[])
         UNION ALL
         SELECT "child"."id", "subtree"."level" + 1
         FROM "subtree"
         JOIN "nodes" "child" ON "child"."parentId" = "subtree"."id"
         WHERE "subtree"."level" < $2
       ),
       "deleted" AS (
         DELETE FROM "nodes"
         WHERE "id" IN (SELECT "id" FROM "subtree")
         RETURNING "fileId"
       )
       INSERT INTO "storageDeletions" ("fileId")
       SELECT "fileId" FROM "deleted" WHERE "fileId" IS NOT NULL`,
      [nodeIds, MAX_FILE_DEPTH],
    );
  }
}
