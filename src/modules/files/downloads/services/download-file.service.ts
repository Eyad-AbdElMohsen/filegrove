import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { NodeRole } from '../../permissions/enums/node-role.enum.js';
import { NodeAccessService } from '../../permissions/services/node-access.service.js';
import { RecentsService } from '../../recents/services/recents.service.js';
import type { Disposition } from '../enums/disposition.enum.js';
import type { FileUrl } from '../types/file-url.type.js';
import { FileUrlsService } from './file-urls.service.js';

@Injectable()
export class DownloadFileService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly nodeAccessService: NodeAccessService,
    private readonly fileUrlsService: FileUrlsService,
    private readonly recentsService: RecentsService,
  ) {}

  async getUrl(
    userId: string,
    nodeId: string,
    disposition: Disposition,
  ): Promise<FileUrl> {
    const node = await this.dataSource.transaction(
      'REPEATABLE READ',
      (manager) =>
        this.nodeAccessService.requireNode(
          manager,
          userId,
          nodeId,
          NodeRole.Viewer,
        ),
    );
    const fileUrl = await this.fileUrlsService.create(node, disposition);

    await this.recentsService.record(this.dataSource.manager, userId, nodeId);

    return fileUrl;
  }
}
