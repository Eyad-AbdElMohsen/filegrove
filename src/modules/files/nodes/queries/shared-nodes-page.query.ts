import { Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import type { TimePosition } from '../../../../common/types/time-position.type.js';
import { VISIBLE_NODE_CONDITION } from '../../permissions/constants/visible-node-condition.constant.js';
import type { ListedNode } from '../types/listed-node.type.js';
import type { SectionPageQuery } from '../types/section-page-query.type.js';

@Injectable()
export class SharedNodesPageQuery implements SectionPageQuery {
  /** Lists what others shared directly with the user, newest first. */
  execute(
    manager: EntityManager,
    userId: string,
    after: TimePosition | undefined,
    limit: number,
  ): Promise<ListedNode[]> {
    // The user's own items can keep an old grant, so they are left out.
    return manager.query<ListedNode[]>(
      `SELECT "nodes".*, "nodeGrants"."createdAt" AS "listedAt"
       FROM "nodeGrants"
       JOIN "nodes" ON "nodes"."id" = "nodeGrants"."nodeId"
       WHERE "nodeGrants"."userId" = $1
         AND "nodes"."ownerId" <> $1
         AND "nodes"."treeOwnerId" <> $1
         AND (
           $2::timestamptz IS NULL
           OR ("nodeGrants"."createdAt", "nodeGrants"."nodeId") < ($2, $3::uuid)
         )
         AND ${VISIBLE_NODE_CONDITION}
       ORDER BY "nodeGrants"."createdAt" DESC, "nodeGrants"."nodeId" DESC
       LIMIT $4`,
      [userId, after?.time ?? null, after?.id ?? null, limit],
    );
  }
}
