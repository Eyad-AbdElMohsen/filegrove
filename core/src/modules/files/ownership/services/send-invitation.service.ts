import { HttpStatus, Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { EntityManager } from 'typeorm';
import { ErrorCode } from '../../../../common/enums/error-code.enum.js';
import { AppException } from '../../../../common/exceptions/app.exception.js';
import type { User } from '../../../users/entities/user.entity.js';
import { UsersService } from '../../../users/services/users.service.js';
import { AuditAction } from '../../audit/enums/audit-action.enum.js';
import { AuditService } from '../../audit/services/audit.service.js';
import { DriveLocksService } from '../../data/services/drive-locks.service.js';
import { NodeRole } from '../../permissions/enums/node-role.enum.js';
import { EditorGrantsService } from '../../permissions/services/editor-grants.service.js';
import { NodeAccessService } from '../../permissions/services/node-access.service.js';
import type { SendInvitationDto } from '../dtos/send-invitation.dto.js';
import { OwnershipInvitation } from '../entities/ownership-invitation.entity.js';
import type { InvitationDetails } from '../types/invitation-details.type.js';
import { assertCanReceive } from '../utilities/assert-can-receive.utility.js';
import { OpenInvitationsService } from './open-invitations.service.js';

@Injectable()
export class SendInvitationService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly driveLocksService: DriveLocksService,
    private readonly nodeAccessService: NodeAccessService,
    private readonly editorGrantsService: EditorGrantsService,
    private readonly openInvitationsService: OpenInvitationsService,
    private readonly usersService: UsersService,
    private readonly auditService: AuditService,
  ) {}

  /**
   * Offers an item to another user and makes them an editor. The owner and
   * the quota change only when they accept.
   */
  send(
    actor: User,
    { nodeId, externalId }: SendInvitationDto,
  ): Promise<InvitationDetails> {
    return this.dataSource.transaction(async (manager) => {
      await this.driveLocksService.lockForNodes(manager, [nodeId]);

      const node = await this.nodeAccessService.requireNode(
        manager,
        actor.id,
        nodeId,
        NodeRole.Owner,
      );
      const recipient = await this.usersService.getByExternalId(
        externalId,
        manager,
      );
      assertCanReceive(recipient, actor.id);

      await this.clearEndedInvitation(manager, nodeId);
      await this.editorGrantsService.ensureEditor(
        manager,
        nodeId,
        recipient.id,
      );

      const invitation = await manager.save(
        manager.create(OwnershipInvitation, {
          nodeId,
          fromUserId: actor.id,
          toUserId: recipient.id,
        }),
      );
      await this.auditService.record(manager, {
        action: AuditAction.OwnershipOffered,
        actorId: actor.id,
        nodeIds: [nodeId],
        metadata: { toUserId: recipient.id },
      });

      return { invitation, node, fromUser: actor, toUser: recipient };
    });
  }

  private async clearEndedInvitation(
    manager: EntityManager,
    nodeId: string,
  ): Promise<void> {
    const invitations = await manager.findBy(OwnershipInvitation, { nodeId });
    const openInvitations = await this.openInvitationsService.findOpen(
      manager,
      invitations,
    );

    if (openInvitations.length > 0) {
      throw new AppException(
        HttpStatus.CONFLICT,
        ErrorCode.InvitationPending,
        'The item has an open invitation. Cancel it first.',
      );
    }

    await manager.delete(OwnershipInvitation, { nodeId });
  }
}
