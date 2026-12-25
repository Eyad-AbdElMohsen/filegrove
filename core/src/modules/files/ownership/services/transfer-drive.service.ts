import { Injectable } from '@nestjs/common';
import { DataSource, IsNull } from 'typeorm';
import { UsersService } from '../../../users/services/users.service.js';
import { AuditAction } from '../../audit/enums/audit-action.enum.js';
import { AuditService } from '../../audit/services/audit.service.js';
import { Node } from '../../data/entities/node.entity.js';
import { DriveLocksService } from '../../data/services/drive-locks.service.js';
import { PlaceNodesService } from '../../data/services/place-nodes.service.js';
import { QuotaService } from '../../quota/services/quota.service.js';
import { ChangeOwnerQuery } from '../queries/change-owner.query.js';
import { assertCanReceive } from '../utilities/assert-can-receive.utility.js';

@Injectable()
export class TransferDriveService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly usersService: UsersService,
    private readonly driveLocksService: DriveLocksService,
    private readonly quotaService: QuotaService,
    private readonly changeOwnerQuery: ChangeOwnerQuery,
    private readonly placeNodesService: PlaceNodesService,
    private readonly auditService: AuditService,
  ) {}

  /**
   * Gives everything a user owns to another user at once, trash included. The
   * drive moves to the drive root of the new owner, with the items of others
   * in it. Items in the folders of other people stay there.
   */
  transfer(fromExternalId: string, toExternalId: string): Promise<void> {
    return this.dataSource.transaction(async (manager) => {
      const fromUser = await this.usersService.getByExternalId(
        fromExternalId,
        manager,
      );
      const toUser = await this.usersService.getByExternalId(
        toExternalId,
        manager,
      );
      assertCanReceive(toUser, fromUser.id);

      const lockedDrives = await this.driveLocksService.lockForOwner(
        manager,
        fromUser.id,
        [fromUser.id, toUser.id],
      );
      await this.quotaService.requireSpaceForFilesOf(
        manager,
        toUser.id,
        fromUser.id,
      );
      // A file added to another drive since then stays, as if added later.
      await this.changeOwnerQuery.execute(
        manager,
        fromUser.id,
        toUser.id,
        lockedDrives,
      );

      const rootNodes = await manager.findBy(Node, {
        treeOwnerId: fromUser.id,
        parentId: IsNull(),
      });
      await this.placeNodesService.moveToDrive(manager, rootNodes, toUser.id);

      await this.auditService.record(manager, {
        action: AuditAction.DriveTransferred,
        actorId: null,
        nodeIds: [],
        metadata: { fromUserId: fromExternalId, toUserId: toExternalId },
      });
    });
  }
}
