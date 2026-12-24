import { HttpStatus, Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { EntityManager } from 'typeorm';
import type { PageQueryDto } from '../../../../common/dtos/page-query.dto.js';
import { ErrorCode } from '../../../../common/enums/error-code.enum.js';
import { AppException } from '../../../../common/exceptions/app.exception.js';
import { Node } from '../../data/entities/node.entity.js';
import { NodeAncestorIdsQuery } from '../../data/queries/node-ancestor-ids.query.js';
import { FolderContentsService } from '../../nodes/services/folder-contents.service.js';
import type { NodePage } from '../../nodes/types/node-page.type.js';
import { NodeRole } from '../../permissions/enums/node-role.enum.js';
import { NodeAccessService } from '../../permissions/services/node-access.service.js';
import { createNodeNotFoundException } from '../../permissions/utilities/create-node-not-found-exception.utility.js';
import { ShareLink } from '../entities/share-link.entity.js';
import { ActiveShareLinksService } from './active-share-links.service.js';
import { VisitorTokensService } from './visitor-tokens.service.js';

/**
 * Shows visitors the shared item and what is inside it. Every read checks the
 * link again, so a link that stops also ends the visits it started.
 */
@Injectable()
export class VisitorNodesService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly visitorTokensService: VisitorTokensService,
    private readonly activeShareLinksService: ActiveShareLinksService,
    private readonly nodeAccessService: NodeAccessService,
    private readonly nodeAncestorIdsQuery: NodeAncestorIdsQuery,
    private readonly folderContentsService: FolderContentsService,
  ) {}

  getNode(visitorToken: string | undefined, nodeId: string): Promise<Node> {
    return this.dataSource.transaction('REPEATABLE READ', (manager) =>
      this.requireSharedNode(manager, visitorToken, nodeId),
    );
  }

  listFolder(
    visitorToken: string | undefined,
    folderId: string,
    page: PageQueryDto,
  ): Promise<NodePage> {
    return this.dataSource.transaction('REPEATABLE READ', async (manager) => {
      const folder = await this.requireSharedNode(
        manager,
        visitorToken,
        folderId,
      );
      this.nodeAccessService.assertFolder(folder);

      return this.folderContentsService.list(
        manager,
        { containerId: folder.id },
        page,
      );
    });
  }

  private async requireSharedNode(
    manager: EntityManager,
    visitorToken: string | undefined,
    nodeId: string,
  ): Promise<Node> {
    const shareLink = await this.requireShareLink(manager, visitorToken);
    const ancestorIds = await this.nodeAncestorIdsQuery.execute(
      manager,
      nodeId,
    );

    if (!ancestorIds.includes(shareLink.nodeId)) {
      throw createNodeNotFoundException();
    }

    // The creator can see everything inside the item, except what is in trash.
    const [visibleNode] = await this.nodeAccessService.requireVisibleNodes(
      manager,
      shareLink.creatorId,
      [nodeId],
      NodeRole.Viewer,
    );

    if (!visibleNode || visibleNode.isInTrash) {
      throw createNodeNotFoundException();
    }

    return visibleNode.node;
  }

  private async requireShareLink(
    manager: EntityManager,
    visitorToken: string | undefined,
  ): Promise<ShareLink> {
    const payload = await this.visitorTokensService.read(visitorToken);
    const shareLink = payload
      ? await manager.findOneBy(ShareLink, {
          id: payload.sub,
          version: payload.version,
        })
      : null;
    const activeIds = await this.activeShareLinksService.findActiveIds(
      manager,
      shareLink ? [shareLink] : [],
    );

    if (!shareLink || !activeIds.has(shareLink.id)) {
      throw new AppException(
        HttpStatus.UNAUTHORIZED,
        ErrorCode.InvalidVisitorToken,
        'The visit has ended. Open the link again.',
      );
    }

    return shareLink;
  }
}
