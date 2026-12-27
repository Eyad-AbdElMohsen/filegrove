import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { AUDIT_CATEGORIES } from '../constants/audit-categories.constant.js';
import { AUDIT_CLEANUP_BATCH_SIZE } from '../constants/audit-cleanup.constant.js';
import { AuditAction } from '../enums/audit-action.enum.js';
import { AuditCategory } from '../enums/audit-category.enum.js';
import { DeleteExpiredEventsQuery } from '../queries/delete-expired-events.query.js';

@Injectable()
export class AuditCleanupService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly deleteExpiredEventsQuery: DeleteExpiredEventsQuery,
  ) {}

  /** Deletes the events that are older than the retention of their category. */
  async deleteExpiredEvents(): Promise<void> {
    for (const category of Object.values(AuditCategory)) {
      // One category after another keeps the load on the database low.
      // eslint-disable-next-line no-await-in-loop
      await this.deleteCategory(category);
    }
  }

  private async deleteCategory(category: AuditCategory): Promise<void> {
    const actions = Object.values(AuditAction).filter(
      (action) => AUDIT_CATEGORIES[action] === category,
    );
    let deletedCount: number;

    do {
      // One batch after another keeps the transactions short.
      // eslint-disable-next-line no-await-in-loop
      deletedCount = await this.dataSource.transaction((manager) =>
        this.deleteExpiredEventsQuery.execute(
          manager,
          category,
          actions,
          AUDIT_CLEANUP_BATCH_SIZE,
        ),
      );
    } while (deletedCount === AUDIT_CLEANUP_BATCH_SIZE);
  }
}
