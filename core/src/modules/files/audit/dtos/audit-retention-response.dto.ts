import { AuditCategory } from '../enums/audit-category.enum.js';
import type { AuditRetention } from '../entities/audit-retention.entity.js';

/** Days that events stay. Null means forever. */
export class AuditRetentionResponseDto {
  /** For created, uploaded, replaced, renamed and moved items. */
  contentDays: number | null;

  /** For roles, links and owners. */
  accessDays: number | null;

  /** For items that were trashed, restored, removed, returned or deleted. */
  deletionDays: number | null;

  static fromRetentions(
    retentions: AuditRetention[],
  ): AuditRetentionResponseDto {
    const daysByCategory = new Map(
      retentions.map(({ category, days }) => [category, days]),
    );

    return {
      contentDays: daysByCategory.get(AuditCategory.Content) ?? null,
      accessDays: daysByCategory.get(AuditCategory.Access) ?? null,
      deletionDays: daysByCategory.get(AuditCategory.Deletion) ?? null,
    };
  }
}
