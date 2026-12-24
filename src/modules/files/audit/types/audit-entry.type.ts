import type { AuditAction } from '../enums/audit-action.enum.js';

import type { AuditMetadata } from './audit-metadata.type.js';

export interface AuditEntry {
  action: AuditAction;
  actorId: string;
  nodeIds: string[];
  metadata?: AuditMetadata;
}
