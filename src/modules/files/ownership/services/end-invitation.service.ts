import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { FindOptionsWhere } from 'typeorm';
import { AuditAction } from '../../audit/enums/audit-action.enum.js';
import { AuditService } from '../../audit/services/audit.service.js';
import { OwnershipInvitation } from '../entities/ownership-invitation.entity.js';
import { OpenInvitationsService } from './open-invitations.service.js';

/** The owner stays the same, and the recipient stays an editor. */
@Injectable()
export class EndInvitationService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly openInvitationsService: OpenInvitationsService,
    private readonly auditService: AuditService,
  ) {}

  /** The recipient says no. */
  decline(userId: string, invitationId: string): Promise<void> {
    return this.end(
      { id: invitationId, toUserId: userId },
      userId,
      AuditAction.OwnershipDeclined,
    );
  }

  /** The sender takes it back. */
  cancel(userId: string, invitationId: string): Promise<void> {
    return this.end(
      { id: invitationId, fromUserId: userId },
      userId,
      AuditAction.OwnershipCancelled,
    );
  }

  private end(
    condition: FindOptionsWhere<OwnershipInvitation>,
    actorId: string,
    action: AuditAction,
  ): Promise<void> {
    return this.dataSource.transaction(async (manager) => {
      const { invitation } = await this.openInvitationsService.lockOpen(
        manager,
        condition,
      );

      await manager.delete(OwnershipInvitation, { id: invitation.id });
      await this.auditService.record(manager, {
        action,
        actorId,
        nodeIds: [invitation.nodeId],
      });
    });
  }
}
