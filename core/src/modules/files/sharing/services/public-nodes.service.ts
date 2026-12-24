import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { EntityManager } from 'typeorm';
import type { PageQueryDto } from '../../../../common/dtos/page-query.dto.js';
import { Node } from '../../data/entities/node.entity.js';
import type { Disposition } from '../../downloads/enums/disposition.enum.js';
import { FileUrlsService } from '../../downloads/services/file-urls.service.js';
import type { FileUrl } from '../../downloads/types/file-url.type.js';
import { FolderContentsService } from '../../nodes/services/folder-contents.service.js';
import type { NodePage } from '../../nodes/types/node-page.type.js';
import { LinkAccessService } from '../../permissions/services/link-access.service.js';
import { NodeAccessService } from '../../permissions/services/node-access.service.js';
import { createNodeNotFoundException } from '../../permissions/utilities/create-node-not-found-exception.utility.js';

/** Opens items to people without an account, when link access allows it. */
@Injectable()
export class PublicNodesService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly linkAccessService: LinkAccessService,
    private readonly nodeAccessService: NodeAccessService,
    private readonly folderContentsService: FolderContentsService,
    private readonly fileUrlsService: FileUrlsService,
  ) {}

  getNode(nodeId: string): Promise<Node> {
    return this.dataSource.transaction('REPEATABLE READ', (manager) =>
      this.requireOpenNode(manager, nodeId),
    );
  }

  async getFileUrl(nodeId: string, disposition: Disposition): Promise<FileUrl> {
    const node = await this.getNode(nodeId);

    return this.fileUrlsService.create(node, disposition);
  }

  listFolder(folderId: string, page: PageQueryDto): Promise<NodePage> {
    return this.dataSource.transaction('REPEATABLE READ', async (manager) => {
      const folder = await this.requireOpenNode(manager, folderId);
      this.nodeAccessService.assertFolder(folder);

      return this.folderContentsService.list(
        manager,
        { containerId: folder.id },
        page,
      );
    });
  }

  private async requireOpenNode(
    manager: EntityManager,
    nodeId: string,
  ): Promise<Node> {
    const settings = await this.linkAccessService.findSettings(manager, [
      nodeId,
    ]);

    if (settings.length === 0) {
      throw createNodeNotFoundException();
    }

    return manager.findOneByOrFail(Node, { id: nodeId });
  }
}
