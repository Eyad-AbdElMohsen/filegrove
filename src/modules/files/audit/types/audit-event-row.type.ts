import type { AuditEvent } from '../entities/audit-event.entity.js';

export interface AuditEventRow extends AuditEvent {
  /** Null when a job or the host app did it. */
  actorExternalId: string | null;
}
