import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';
import type { AuditAction } from '../enums/audit-action.enum.js';
import type { AuditMetadata } from '../types/audit-metadata.type.js';

/**
 * Append-only history. A trigger rejects updates and deletes, except the
 * deletes of AuditCleanupService. There are no foreign keys, because an event
 * outlives the user and nodes it names.
 */
@Entity('auditEvents')
@Index('IDX_auditEvents_createdAt_id', ['createdAt', 'id'])
@Index('IDX_auditEvents_action_createdAt', ['action', 'createdAt'])
@Index('IDX_auditEvents_nodeIds', { synchronize: false })
export class AuditEvent {
  @PrimaryGeneratedColumn('uuid', {
    primaryKeyConstraintName: 'PK_auditEvents',
  })
  id: string;

  @Column({ type: 'text' })
  action: AuditAction;

  /** Null when a job did it. */
  @Column({ type: 'uuid', nullable: true })
  actorId: string | null;

  @Column({ type: 'uuid', array: true })
  nodeIds: string[];

  @Column({ type: 'jsonb', default: {} })
  metadata: AuditMetadata;

  @CreateDateColumn({
    type: 'timestamptz',
    precision: 3,
    default: () => 'clock_timestamp()',
  })
  createdAt: Date;
}
