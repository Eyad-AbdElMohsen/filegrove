import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DataSource } from 'typeorm';
import { EnvironmentConfig } from '../../../../config/environment/environment.config.js';
import { DriveLocksService } from '../../data/services/drive-locks.service.js';
import { TRASH_CLEANUP_BATCH_SIZE } from '../constants/trash.constant.js';
import { ExpiredTrashQuery } from '../queries/expired-trash.query.js';
import { DeleteNodesService } from './delete-nodes.service.js';

const DAY_IN_MILLISECONDS = 24 * 60 * 60 * 1000;

@Injectable()
export class TrashCleanupService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly expiredTrashQuery: ExpiredTrashQuery,
    private readonly driveLocksService: DriveLocksService,
    private readonly deleteNodesService: DeleteNodesService,
    private readonly config: ConfigService<EnvironmentConfig, true>,
  ) {}

  /** Deletes everything that stayed in trash longer than the retention. */
  async deleteExpiredNodes(): Promise<void> {
    const retentionDays = this.config.get('TRASH_RETENTION_DAYS', {
      infer: true,
    });
    const trashedBefore = new Date(
      Date.now() - retentionDays * DAY_IN_MILLISECONDS,
    );
    let hasMore = true;

    while (hasMore) {
      // One batch after another keeps the locks short.
      // eslint-disable-next-line no-await-in-loop
      hasMore = await this.deleteBatch(trashedBefore);
    }
  }

  /** Returns whether there was anything to delete. */
  private async deleteBatch(trashedBefore: Date): Promise<boolean> {
    const nodeIds = await this.expiredTrashQuery.findIds(
      this.dataSource.manager,
      trashedBefore,
      TRASH_CLEANUP_BATCH_SIZE,
    );

    if (nodeIds.length === 0) {
      return false;
    }

    await this.dataSource.transaction(async (manager) => {
      await this.driveLocksService.lockForSubtrees(manager, nodeIds);

      // An owner may have restored an item while the job waited.
      const expiredIds = await this.expiredTrashQuery.filterIds(
        manager,
        trashedBefore,
        nodeIds,
      );

      if (expiredIds.length > 0) {
        await this.deleteNodesService.deleteInTransaction(
          manager,
          null,
          expiredIds,
        );
      }
    });

    return true;
  }
}
