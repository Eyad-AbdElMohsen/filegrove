import { Injectable } from '@nestjs/common';
import { In } from 'typeorm';
import type { EntityManager, FindOptionsWhere } from 'typeorm';
import { UserStatus } from '../../../users/enums/user-status.enum.js';
import { UsersService } from '../../../users/services/users.service.js';
import { Node } from '../../data/entities/node.entity.js';
import { DriveLocksService } from '../../data/services/drive-locks.service.js';
import { SharersService } from '../../permissions/services/sharers.service.js';
import { OwnershipInvitation } from '../entities/ownership-invitation.entity.js';
import type { InvitationDetails } from '../types/invitation-details.type.js';
import { createInvitationNotFoundException } from '../utilities/create-invitation-not-found-exception.utility.js';

/** Decides which invitations can still be answered. */
@Injectable()
export class OpenInvitationsService {
  constructor(
    private readonly driveLocksService: DriveLocksService,
    private readonly sharersService: SharersService,
    private readonly usersService: UsersService,
  ) {}

  /**
   * Locks the drive of the item and returns the invitation. Everyone who
   * answers or ends one holds that lock, so nobody else can do it meanwhile.
   */
  async lockOpen(
    manager: EntityManager,
    condition: FindOptionsWhere<OwnershipInvitation>,
    otherTreeOwnerIds: string[] = [],
  ): Promise<InvitationDetails> {
    const invitation = await manager.findOneBy(OwnershipInvitation, condition);

    if (!invitation) {
      throw createInvitationNotFoundException();
    }

    await this.driveLocksService.lockForNodes(
      manager,
      [invitation.nodeId],
      otherTreeOwnerIds,
    );

    // It may have been answered while this request waited for the lock.
    const [details] = await this.findOpen(
      manager,
      await manager.findBy(OwnershipInvitation, condition),
    );

    if (!details) {
      throw createInvitationNotFoundException();
    }

    return details;
  }

  /**
   * Leaves out invitations that ended without an answer: the item is in trash
   * or has another owner, a user is suspended, or the recipient lost the
   * editor role.
   */
  async findOpen(
    manager: EntityManager,
    invitations: OwnershipInvitation[],
  ): Promise<InvitationDetails[]> {
    const candidates = await this.sharersService.keepEntitled(
      manager,
      invitations,
      ({ nodeId, toUserId }) => ({ nodeId, userId: toUserId }),
    );
    const nodes = await manager.findBy(Node, {
      id: In(candidates.map(({ nodeId }) => nodeId)),
    });
    const users = await this.usersService.findByIds(
      candidates.flatMap(({ fromUserId, toUserId }) => [fromUserId, toUserId]),
      manager,
    );
    const nodesById = new Map(nodes.map((node) => [node.id, node]));
    const usersById = new Map(users.map((user) => [user.id, user]));

    return candidates.flatMap((invitation) => {
      const node = nodesById.get(invitation.nodeId);
      const fromUser = usersById.get(invitation.fromUserId);
      const toUser = usersById.get(invitation.toUserId);

      return toUser &&
        fromUser?.status === UserStatus.Active &&
        node?.ownerId === fromUser.id
        ? [{ invitation, node, fromUser, toUser }]
        : [];
    });
  }
}
