import { IsInt, IsOptional, Max, Min } from 'class-validator';
import { MAX_AUDIT_RETENTION_DAYS } from '../constants/audit-retention.constant.js';

/** What you leave out stays as it is. Null keeps the events forever. */
export class UpdateAuditRetentionDto {
  /** For created, uploaded, replaced, renamed and moved items. */
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(MAX_AUDIT_RETENTION_DAYS)
  contentDays?: number | null;

  /** For roles, links and owners. */
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(MAX_AUDIT_RETENTION_DAYS)
  accessDays?: number | null;

  /** For items that were trashed, restored, removed, returned or deleted. */
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(MAX_AUDIT_RETENTION_DAYS)
  deletionDays?: number | null;
}
