import { HttpStatus, Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { EntityManager } from 'typeorm';
import type { PageQueryDto } from '../../../../common/dtos/page-query.dto.js';
import { ErrorCode } from '../../../../common/enums/error-code.enum.js';
import { AppException } from '../../../../common/exceptions/app.exception.js';
import { Node } from '../../data/entities/node.entity.js';
import { NodeAncestorIdsQuery } from '../../data/queries/node-ancestor-ids.query.js';
import { Disposition } from '../../downloads/enums/disposition.enum.js';
import { FileUrlsService } from '../../downloads/services/file-urls.service.js';
import type { FileUrl } from '../../downloads/types/file-url.type.js';
import { FolderContentsService } from '../../nodes/services/folder-contents.service.js';
import type { NodePage } from '../../nodes/types/node-page.type.js';
import { NodeRole } from '../../permissions/enums/node-role.enum.js';
import { NodeAccessService } from '../../permissions/services/node-access.service.js';
import { createNodeNotFoundException } from '../../permissions/utilities/create-node-not-found-exception.utility.js';
import { ShareLink } from '../entities/share-link.entity.js';
import type { SharedNode } from '../types/shared-node.type.js';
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
    private readonly fileUrlsService: FileUrlsService,
  ) {}

  getNode(visitorToken: string | undefined, nodeId: string): Promise<Node> {
    return this.dataSource.transaction('REPEATABLE READ', async (manager) => {
      const { node } = await this.requireSharedNode(
        manager,
        visitorToken,
        nodeId,
      );

      return node;
    });
  }

  /**
   * A visitor can always save what they can see. Turning downloads off removes
   * the easy way, and closes files that a browser cannot show.
   */
  async getFileUrl(
    visitorToken: string | undefined,
    nodeId: string,
    disposition: Disposition,
  ): Promise<FileUrl> {
    const { node, shareLink } = await this.dataSource.transaction(
      'REPEATABLE READ',
      (manager) => this.requireSharedNode(manager, visitorToken, nodeId),
    );

    if (!shareLink.allowDownload && disposition === Disposition.Attachment) {
      throw new AppException(
        HttpStatus.FORBIDDEN,
        ErrorCode.DownloadNotAllowed,
        'This link does not allow downloads.',
      );
    }

    return this.fileUrlsService.create(node, disposition);
  }

  listFolder(
    visitorToken: string | undefined,
    folderId: string,
    page: PageQueryDto,
  ): Promise<NodePage> {
    return this.dataSource.transaction('REPEATABLE READ', async (manager) => {
      const { node: folder } = await this.requireSharedNode(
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
  ): Promise<SharedNode> {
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

    return { node: visibleNode.node, shareLink };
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
