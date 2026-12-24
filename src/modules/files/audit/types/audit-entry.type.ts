import type { AuditAction } from '../enums/audit-action.enum.js';

import type { AuditMetadata } from './audit-metadata.type.js';

export interface AuditEntry {
  action: AuditAction;
  /** Null when a job did it. */
  actorId: string | null;
  nodeIds: string[];
  metadata?: AuditMetadata;
}
