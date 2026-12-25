import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { AuditAction } from '../../audit/enums/audit-action.enum.js';
import { AuditService } from '../../audit/services/audit.service.js';
import { Node } from '../../data/entities/node.entity.js';
import { PlaceNodesService } from '../../data/services/place-nodes.service.js';
import { EditorGrantsService } from '../../permissions/services/editor-grants.service.js';
import { HiddenParentsService } from '../../permissions/services/hidden-parents.service.js';
import { QuotaService } from '../../quota/services/quota.service.js';
import { OwnershipInvitation } from '../entities/ownership-invitation.entity.js';
import { OpenInvitationsService } from './open-invitations.service.js';

@Injectable()
export class AcceptInvitationService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly openInvitationsService: OpenInvitationsService,
    private readonly quotaService: QuotaService,
    private readonly placeNodesService: PlaceNodesService,
    private readonly editorGrantsService: EditorGrantsService,
    private readonly hiddenParentsService: HiddenParentsService,
    private readonly auditService: AuditService,
  ) {}

  /**
   * Only the item itself changes owner. What is inside a folder moves with it,
   * and keeps its owners and their quotas.
   */
  accept(userId: string, invitationId: string): Promise<Node> {
    return this.dataSource.transaction(async (manager) => {
      const { node, invitation, fromUser } =
        await this.openInvitationsService.lockOpen(
          manager,
          { id: invitationId, toUserId: userId },
          [userId],
        );

      await this.quotaService.requireSpace(
        manager,
        userId,
        node.sizeBytes ?? 0,
      );

      await manager.delete(OwnershipInvitation, { id: invitationId });
      node.ownerId = userId;
      await manager.save(node);

      if (node.treeOwnerId !== userId) {
        await this.placeNodesService.returnToOwners(manager, [node]);
      }

      await this.editorGrantsService.ensureEditor(
        manager,
        node.id,
        invitation.fromUserId,
      );
      await this.auditService.record(manager, {
        action: AuditAction.OwnershipAccepted,
        actorId: userId,
        nodeIds: [node.id],
        metadata: { fromUserId: fromUser.externalId },
      });

      const acceptedNode = await manager.findOneByOrFail(Node, { id: node.id });
      await this.hiddenParentsService.hide(manager, userId, [acceptedNode]);

      return acceptedNode;
    });
  }
}
