import { Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import type { TimePosition } from '../../../../common/types/time-position.type.js';
import { VISIBLE_NODE_CONDITION } from '../../permissions/constants/visible-node-condition.constant.js';
import type { ListedNode } from '../types/listed-node.type.js';
import type { SectionPageQuery } from '../types/section-page-query.type.js';

@Injectable()
export class RecentNodesPageQuery implements SectionPageQuery {
  /** Lists the files the user worked with and can still see, newest first. */
  execute(
    manager: EntityManager,
    userId: string,
    after: TimePosition | undefined,
    limit: number,
  ): Promise<ListedNode[]> {
    return manager.query<ListedNode[]>(
      `SELECT "nodes".*, "nodeRecents"."usedAt" AS "listedAt"
       FROM "nodeRecents"
       JOIN "nodes" ON "nodes"."id" = "nodeRecents"."nodeId"
       WHERE "nodeRecents"."userId" = $1
         AND (
           $2::timestamptz IS NULL
           OR ("nodeRecents"."usedAt", "nodeRecents"."nodeId") < ($2, $3::uuid)
         )
         AND ${VISIBLE_NODE_CONDITION}
       ORDER BY "nodeRecents"."usedAt" DESC, "nodeRecents"."nodeId" DESC
       LIMIT $4`,
      [userId, after?.time ?? null, after?.id ?? null, limit],
    );
  }
}
