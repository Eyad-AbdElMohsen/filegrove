import { Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import type { AuditAction } from '../enums/audit-action.enum.js';
import type { AuditCategory } from '../enums/audit-category.enum.js';

@Injectable()
export class DeleteExpiredEventsQuery {
  /**
   * Deletes events of a category that are older than its retention, and returns
   * how many. Needs a transaction, because the permission to delete ends with it.
   */
  async execute(
    manager: EntityManager,
    category: AuditCategory,
    actions: AuditAction[],
    limit: number,
  ): Promise<number> {
    // The trigger of the table refuses every delete without this setting.
    await manager.query(
      `SELECT set_config('filegrove.auditCleanup', 'on', true)`,
    );

    // Reads the retention here, so a longer one also stops a running cleanup.
    // Without one, the comparison is null and nothing matches.
    const [row] = await manager.query<[{ deletedCount: number }]>(
      `WITH "deleted" AS (
         DELETE FROM "auditEvents"
         WHERE "id" IN (
           SELECT "id"
           FROM "auditEvents"
           WHERE "action" = ANY($2::text[])
             AND "createdAt" < (
               SELECT now() - "days" * interval '1 day'
               FROM "auditRetentions"
               WHERE "category" = $1
             )
           LIMIT $3
         )
         RETURNING "id"
       )
       SELECT count(*) AS "deletedCount" FROM "deleted"`,
      [category, actions, limit],
    );

    return row.deletedCount;
  }
}
