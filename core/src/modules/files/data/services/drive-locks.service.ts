import { HttpStatus, Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import { ErrorCode } from '../../../../common/enums/error-code.enum.js';
import { AppException } from '../../../../common/exceptions/app.exception.js';
import { LockDrivesQuery } from '../queries/lock-drives.query.js';
import { RelatedDrivesQuery } from '../queries/related-drives.query.js';

/**
 * Lets one change at a time touch the tree and grants of a drive, until the
 * transaction ends. Row locks are not enough: two moves can form a cycle
 * together while each one locks different rows. Take every lock in one call,
 * and check permissions afterwards, so that no one can revoke them before the
 * change is saved.
 */
@Injectable()
export class DriveLocksService {
  constructor(
    private readonly lockDrivesQuery: LockDrivesQuery,
    private readonly relatedDrivesQuery: RelatedDrivesQuery,
  ) {}

  async lockDrive(manager: EntityManager, treeOwnerId: string): Promise<void> {
    await this.lockDrivesQuery.execute(manager, [treeOwnerId]);
  }

  /** Locks the drives the nodes live in, and any other drives given. */
  async lockForNodes(
    manager: EntityManager,
    nodeIds: string[],
    otherTreeOwnerIds: string[] = [],
  ): Promise<void> {
    await this.lock(manager, async () => [
      ...otherTreeOwnerIds,
      ...(await this.relatedDrivesQuery.findForNodes(manager, nodeIds)),
    ]);
  }

  /**
   * Locks every drive where the user owns something, and any others given.
   * Returns the locked drives.
   */
  async lockForOwner(
    manager: EntityManager,
    ownerId: string,
    otherTreeOwnerIds: string[],
  ): Promise<string[]> {
    return this.lock(manager, async () => [
      ...otherTreeOwnerIds,
      ...(await this.relatedDrivesQuery.findForOwner(manager, ownerId)),
    ]);
  }

  /** Also locks the drives of the users who own the nodes. */
  async lockForNodesAndOwners(
    manager: EntityManager,
    nodeIds: string[],
  ): Promise<void> {
    await this.lock(manager, () =>
      this.relatedDrivesQuery.findForNodesAndOwners(manager, nodeIds),
    );
  }

  /** Also locks the drives of everyone who owns an item inside the nodes. */
  async lockForSubtrees(
    manager: EntityManager,
    nodeIds: string[],
  ): Promise<void> {
    await this.lock(manager, () =>
      this.relatedDrivesQuery.findForSubtrees(manager, nodeIds),
    );
  }

  private async lock(
    manager: EntityManager,
    findDrives: () => Promise<string[]>,
  ): Promise<string[]> {
    const lockedDrives = new Set(await findDrives());
    await this.lockDrivesQuery.execute(manager, [...lockedDrives]);

    // The nodes may have changed drive while this request waited.
    const currentDrives = await findDrives();

    if (currentDrives.some((treeOwnerId) => !lockedDrives.has(treeOwnerId))) {
      throw new AppException(
        HttpStatus.CONFLICT,
        ErrorCode.ChangedMeanwhile,
        'The items changed at the same time. Try again.',
      );
    }

    return [...lockedDrives];
  }
}
