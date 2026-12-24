import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';
import type { AuditAction } from '../enums/audit-action.enum.js';
import type { AuditMetadata } from '../types/audit-metadata.type.js';

/**
 * Append-only history. A trigger rejects updates and deletes. There are no
 * foreign keys, because an event outlives the user and nodes it names.
 */
@Entity('auditEvents')
export class AuditEvent {
  @PrimaryGeneratedColumn('uuid', {
    primaryKeyConstraintName: 'PK_auditEvents',
  })
  id: string;

  @Column({ type: 'text' })
  action: AuditAction;

  @Column({ type: 'uuid' })
  actorId: string;

  @Column({ type: 'uuid', array: true })
  nodeIds: string[];

  @Column({ type: 'jsonb', default: {} })
  metadata: AuditMetadata;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;
}
