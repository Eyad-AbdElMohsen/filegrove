import type { INestApplication } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { AuditAction } from '../../src/modules/files/audit/enums/audit-action.enum.js';

/** Adds events of the past, which the API cannot make. */
export async function addAuditEvents(
  app: INestApplication,
  nodeId: string,
  {
    action,
    daysAgo,
    count = 1,
  }: { action: AuditAction; daysAgo: number; count?: number },
): Promise<void> {
  await app.get(DataSource).query(
    `INSERT INTO "auditEvents" ("action", "nodeIds", "createdAt")
     SELECT $2, ARRAY[$1::uuid], now() - $3 * interval '1 day'
     FROM generate_series(1, $4::integer)`,
    [nodeId, action, daysAgo, count],
  );
}
