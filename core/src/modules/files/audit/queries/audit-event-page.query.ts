import { Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import type { AuditEventPageRequest } from '../types/audit-event-page-request.type.js';
import type { AuditEventRow } from '../types/audit-event-row.type.js';

@Injectable()
export class AuditEventPageQuery {
  /** Lists events of the whole install or of one item, newest first. */
  execute(
    manager: EntityManager,
    { nodeId, after, limit }: AuditEventPageRequest,
  ): Promise<AuditEventRow[]> {
    return manager.query<AuditEventRow[]>(
      `SELECT "event".*, "actor"."externalId" AS "actorExternalId"
       FROM "auditEvents" "event"
       LEFT JOIN "users" "actor" ON "actor"."id" = "event"."actorId"
       WHERE ($1::uuid IS NULL OR "event"."nodeIds" @> ARRAY[$1::uuid])
         AND ($2::timestamptz IS NULL
              OR ("event"."createdAt", "event"."id") < ($2, $3::uuid))
       ORDER BY "event"."createdAt" DESC, "event"."id" DESC
       LIMIT $4`,
      [nodeId ?? null, after?.time ?? null, after?.id ?? null, limit],
    );
  }
}
