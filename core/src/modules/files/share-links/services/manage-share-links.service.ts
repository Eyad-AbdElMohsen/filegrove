import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { EntityManager } from 'typeorm';
import { AuditAction } from '../../audit/enums/audit-action.enum.js';
import { AuditService } from '../../audit/services/audit.service.js';
import { DriveLocksService } from '../../data/services/drive-locks.service.js';
import { NodeRole } from '../../permissions/enums/node-role.enum.js';
import { NodeAccessService } from '../../permissions/services/node-access.service.js';
import type { CreateShareLinkDto } from '../dtos/create-share-link.dto.js';
import type { UpdateShareLinkDto } from '../dtos/update-share-link.dto.js';
import { ShareLink } from '../entities/share-link.entity.js';
import type { ShareLinkDetails } from '../types/share-link-details.type.js';
import { createShareLinkNotFoundException } from '../utilities/create-share-link-not-found-exception.utility.js';
import { hashPassword } from '../utilities/hash-password.utility.js';
import { ActiveShareLinksService } from './active-share-links.service.js';
import { ShareLinkTokensService } from './share-link-tokens.service.js';

@Injectable()
export class ManageShareLinksService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly driveLocksService: DriveLocksService,
    private readonly nodeAccessService: NodeAccessService,
    private readonly activeShareLinksService: ActiveShareLinksService,
    private readonly shareLinkTokensService: ShareLinkTokensService,
    private readonly auditService: AuditService,
  ) {}

  create(
    userId: string,
    nodeId: string,
    { password, expiresAt, allowDownload }: CreateShareLinkDto,
  ): Promise<ShareLinkDetails> {
    return this.dataSource.transaction(async (manager) => {
      await this.driveLocksService.lockForNodes(manager, [nodeId]);
      await this.nodeAccessService.requireOwnRole(
        manager,
        userId,
        nodeId,
        NodeRole.Editor,
      );

      const shareLink = await manager.save(
        manager.create(ShareLink, {
          nodeId,
          creatorId: userId,
          // After the check, because hashing is slow on purpose.
          passwordHash: password ? await hashPassword(password) : null,
          expiresAt: expiresAt ?? null,
          allowDownload,
        }),
      );
      await this.record(
        manager,
        AuditAction.ShareLinkCreated,
        userId,
        shareLink,
      );

      return this.addDetails(manager, shareLink);
    });
  }

  update(
    userId: string,
    shareLinkId: string,
    { password, expiresAt, allowDownload }: UpdateShareLinkDto,
  ): Promise<ShareLinkDetails> {
    const endsVisits = password !== undefined || expiresAt !== undefined;

    return this.dataSource.transaction(async (manager) => {
      const shareLink = await this.requireShareLink(
        manager,
        userId,
        shareLinkId,
      );

      await manager.update(
        ShareLink,
        { id: shareLinkId },
        {
          passwordHash: password ? await hashPassword(password) : password,
          expiresAt,
          allowDownload,
          version: shareLink.version + (endsVisits ? 1 : 0),
        },
      );
      const updatedLink = await manager.findOneByOrFail(ShareLink, {
        id: shareLinkId,
      });
      await this.record(
        manager,
        AuditAction.ShareLinkUpdated,
        userId,
        updatedLink,
      );

      return this.addDetails(manager, updatedLink);
    });
  }

  async delete(userId: string, shareLinkId: string): Promise<void> {
    await this.dataSource.transaction(async (manager) => {
      const shareLink = await this.requireShareLink(
        manager,
        userId,
        shareLinkId,
      );

      await manager.delete(ShareLink, { id: shareLinkId });
      await this.record(
        manager,
        AuditAction.ShareLinkDeleted,
        userId,
        shareLink,
      );
    });
  }

  /**
   * Any editor of the node may change a link, not only its creator. For others
   * the link does not exist, so its id does not leak.
   */
  private async requireShareLink(
    manager: EntityManager,
    userId: string,
    shareLinkId: string,
  ): Promise<ShareLink> {
    const foundLink = await manager.findOneBy(ShareLink, { id: shareLinkId });

    if (!foundLink) {
      throw createShareLinkNotFoundException();
    }

    await this.driveLocksService.lockForNodes(manager, [foundLink.nodeId]);

    const isEditor = await this.nodeAccessService.hasOwnRole(
      manager,
      userId,
      foundLink.nodeId,
      NodeRole.Editor,
    );
    // Another request may have changed it while this one waited for the lock.
    const shareLink = await manager.findOneBy(ShareLink, { id: shareLinkId });

    if (!isEditor || !shareLink) {
      throw createShareLinkNotFoundException();
    }

    // Refuses an item in trash, like the list of its links does.
    await this.nodeAccessService.requireNode(
      manager,
      userId,
      foundLink.nodeId,
      NodeRole.Editor,
    );

    return shareLink;
  }

  private async record(
    manager: EntityManager,
    action: AuditAction,
    actorId: string,
    { id, nodeId, passwordHash, expiresAt, allowDownload }: ShareLink,
  ): Promise<void> {
    await this.auditService.record(manager, {
      action,
      actorId,
      nodeIds: [nodeId],
      metadata: {
        shareLinkId: id,
        hasPassword: passwordHash !== null,
        expiresAt: expiresAt?.toISOString() ?? null,
        allowDownload,
      },
    });
  }

  private async addDetails(
    manager: EntityManager,
    shareLink: ShareLink,
  ): Promise<ShareLinkDetails> {
    const activeIds = await this.activeShareLinksService.findActiveIds(
      manager,
      [shareLink],
    );

    return {
      shareLink,
      token: this.shareLinkTokensService.create(shareLink.id),
      isActive: activeIds.has(shareLink.id),
    };
  }
}
