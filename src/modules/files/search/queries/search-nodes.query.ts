import { Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import type { Node } from '../../data/entities/node.entity.js';
import { VISIBLE_NODE_CONDITION } from '../../permissions/constants/visible-node-condition.constant.js';
import type { NamePosition } from '../types/name-position.type.js';

@Injectable()
export class SearchNodesQuery {
  /** Finds items by name, sorted by name, wherever the user has a role. */
  execute(
    manager: EntityManager,
    userId: string,
    pattern: string,
    after: NamePosition | undefined,
    limit: number,
  ): Promise<Node[]> {
    // The index finds the matches in every drive the user can reach a part of.
    // OFFSET 0 makes the database sort them first, so it checks the access only
    // until the page is full. ARRAY lets the index use the list of drives.
    return manager.query<Node[]>(
      `SELECT *
       FROM (
         SELECT *
         FROM "nodes"
         WHERE "treeOwnerId" = ANY (ARRAY(
             SELECT $1::uuid
             UNION
             SELECT "treeOwnerId"
             FROM "nodes"
             WHERE "ownerId" = $1 AND "ownerId" <> "treeOwnerId"
             UNION
             SELECT "sharedNode"."treeOwnerId"
             FROM "nodeGrants"
             JOIN "nodes" "sharedNode"
               ON "sharedNode"."id" = "nodeGrants"."nodeId"
             WHERE "nodeGrants"."userId" = $1
           ))
           AND "name" ILIKE $2
           AND ($3::text IS NULL OR ("name", "id") > ($3, $4::uuid))
         ORDER BY "name", "id"
         OFFSET 0
       ) AS "nodes"
       WHERE ${VISIBLE_NODE_CONDITION}
       ORDER BY "name", "id"
       LIMIT $5`,
      [userId, pattern, after?.name ?? null, after?.id ?? null, limit],
    );
  }
}
