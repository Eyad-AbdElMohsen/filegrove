import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { UpdateAuditRetentionDto } from '../dtos/update-audit-retention.dto.js';
import { AuditRetention } from '../entities/audit-retention.entity.js';
import { AuditCategory } from '../enums/audit-category.enum.js';

@Injectable()
export class AuditRetentionService {
  constructor(private readonly dataSource: DataSource) {}

  /** A category that was never set is missing. */
  find(): Promise<AuditRetention[]> {
    return this.dataSource.manager.find(AuditRetention);
  }

  /** Changes only what is given. The next cleanup uses it. */
  async update({
    contentDays,
    accessDays,
    deletionDays,
  }: UpdateAuditRetentionDto): Promise<AuditRetention[]> {
    const changes = [
      { category: AuditCategory.Content, days: contentDays },
      { category: AuditCategory.Access, days: accessDays },
      { category: AuditCategory.Deletion, days: deletionDays },
    ].filter(({ days }) => days !== undefined);

    if (changes.length > 0) {
      await this.dataSource.manager.upsert(AuditRetention, changes, [
        'category',
      ]);
    }

    return this.find();
  }
}
