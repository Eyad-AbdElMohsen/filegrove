import { Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import type { TimePosition } from '../../../../common/types/time-position.type.js';
import { VISIBLE_NODE_CONDITION } from '../../permissions/constants/visible-node-condition.constant.js';
import type { ListedNode } from '../types/listed-node.type.js';
import type { SectionPageQuery } from '../types/section-page-query.type.js';

@Injectable()
export class StarredNodesPageQuery implements SectionPageQuery {
  /** Lists what the user starred and can still see, newest first. */
  execute(
    manager: EntityManager,
    userId: string,
    after: TimePosition | undefined,
    limit: number,
  ): Promise<ListedNode[]> {
    return manager.query<ListedNode[]>(
      `SELECT "nodes".*, "nodeStars"."starredAt" AS "listedAt"
       FROM "nodeStars"
       JOIN "nodes" ON "nodes"."id" = "nodeStars"."nodeId"
       WHERE "nodeStars"."userId" = $1
         AND (
           $2::timestamptz IS NULL
           OR ("nodeStars"."starredAt", "nodeStars"."nodeId") < ($2, $3::uuid)
         )
         AND ${VISIBLE_NODE_CONDITION}
       ORDER BY "nodeStars"."starredAt" DESC, "nodeStars"."nodeId" DESC
       LIMIT $4`,
      [userId, after?.time ?? null, after?.id ?? null, limit],
    );
  }
}
