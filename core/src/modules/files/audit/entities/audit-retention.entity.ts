import { Check, Column, Entity, PrimaryColumn } from 'typeorm';
import type { AuditCategory } from '../enums/audit-category.enum.js';

/** How long the events of a category stay. Without a row, they stay forever. */
@Entity('auditRetentions')
@Check(
  'CHK_auditRetentions_category',
  `"category" IN ('content', 'access', 'deletion')`,
)
@Check('CHK_auditRetentions_days', `"days" >= 1`)
export class AuditRetention {
  @PrimaryColumn({
    type: 'text',
    primaryKeyConstraintName: 'PK_auditRetentions',
  })
  category: AuditCategory;

  /** Null keeps the events forever. */
  @Column({ type: 'integer', nullable: true })
  days: number | null;
}
