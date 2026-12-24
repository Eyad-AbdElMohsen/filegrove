import { MAX_FILE_DEPTH } from '../../data/constants/node-limits.constant.js';

/**
 * For SQL that lists items from many places. True when the row of "nodes" is
 * outside trash and user $1 has any role on it, by the same rules as
 * NodeAccessQuery. It walks up from one row at a time, so with a LIMIT the
 * database stops when the page is full.
 */
export const VISIBLE_NODE_CONDITION = `(
  WITH RECURSIVE "path" AS (
    SELECT "nodes"."id", "nodes"."parentId", "nodes"."ownerId",
           "nodes"."treeOwnerId", "nodes"."trashedAt", 1 AS "level"
    UNION ALL
    SELECT "parent"."id", "parent"."parentId", "parent"."ownerId",
           "parent"."treeOwnerId", "parent"."trashedAt", "path"."level" + 1
    FROM "path"
    JOIN "nodes" "parent" ON "parent"."id" = "path"."parentId"
    WHERE "path"."level" < ${String(MAX_FILE_DEPTH)}
  )
  SELECT bool_and("trashedAt" IS NULL)
     AND bool_or(
       "ownerId" = $1
       OR "treeOwnerId" = $1
       OR EXISTS (
         SELECT 1
         FROM "nodeGrants"
         WHERE "nodeGrants"."nodeId" = "path"."id"
           AND "nodeGrants"."userId" = $1
       )
     )
  FROM "path"
)`;
