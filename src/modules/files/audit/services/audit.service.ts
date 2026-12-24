import { Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import { AuditEvent } from '../entities/audit-event.entity.js';
import type { AuditEntry } from '../types/audit-entry.type.js';

@Injectable()
export class AuditService {
  /** Uses the caller's transaction, so a change and its event save together. */
  async record(manager: EntityManager, entry: AuditEntry): Promise<void> {
    await manager.insert(AuditEvent, {
      action: entry.action,
      actorId: entry.actorId,
      nodeIds: entry.nodeIds,
      metadata: entry.metadata ?? {},
    });
  }
}
