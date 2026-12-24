import type { AuditEventRow } from './audit-event-row.type.js';

export interface AuditEventPage {
  events: AuditEventRow[];
  nextCursor: string | null;
}
