import { HttpStatus, Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import { ErrorCode } from '../../../../common/enums/error-code.enum.js';
import { AppException } from '../../../../common/exceptions/app.exception.js';
import { StorageUsageQuery } from '../queries/storage-usage.query.js';
import { getRemainingBytes } from '../utilities/get-remaining-bytes.utility.js';

@Injectable()
export class QuotaService {
  constructor(private readonly storageUsageQuery: StorageUsageQuery) {}

  /** Like `requireSpace`, for everything another user has stored. */
  async requireSpaceForFilesOf(
    manager: EntityManager,
    userId: string,
    otherUserId: string,
  ): Promise<void> {
    const { usedBytes } = await this.storageUsageQuery.execute(
      manager,
      otherUserId,
    );

    await this.requireSpace(manager, userId, usedBytes);
  }

  /**
   * Makes sure the user can store this much more. Others who ask for the same
   * user wait until the transaction ends, so it must also save what uses the
   * space. Take drive locks first.
   */
  async requireSpace(
    manager: EntityManager,
    userId: string,
    sizeBytes: number,
  ): Promise<void> {
    await manager.query(
      `SELECT pg_advisory_xact_lock(hashtextextended('quota:' || $1, 0))`,
      [userId],
    );

    const usage = await this.storageUsageQuery.execute(manager, userId);

    if (sizeBytes > getRemainingBytes(usage)) {
      throw new AppException(
        HttpStatus.CONFLICT,
        ErrorCode.QuotaExceeded,
        'There is not enough storage left.',
      );
    }
  }
}
