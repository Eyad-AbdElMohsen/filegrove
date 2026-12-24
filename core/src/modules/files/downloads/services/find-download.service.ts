import { HttpStatus, Injectable } from '@nestjs/common';
import { DataSource, MoreThan } from 'typeorm';
import type { EntityManager } from 'typeorm';
import { ErrorCode } from '../../../../common/enums/error-code.enum.js';
import { AppException } from '../../../../common/exceptions/app.exception.js';
import { NodeRole } from '../../permissions/enums/node-role.enum.js';
import { NodeAccessService } from '../../permissions/services/node-access.service.js';
import { Download } from '../entities/download.entity.js';
import type { DownloadDetails } from '../types/download-details.type.js';
import { FileUrlsService } from './file-urls.service.js';
import { ZipContentsService } from './zip-contents.service.js';

@Injectable()
export class FindDownloadService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly nodeAccessService: NodeAccessService,
    private readonly zipContentsService: ZipContentsService,
    private readonly fileUrlsService: FileUrlsService,
  ) {}

  /**
   * The zip is a copy, so its URL is only for users who can still get every
   * file in it.
   */
  async find(userId: string, downloadId: string): Promise<DownloadDetails> {
    const download = await this.dataSource.transaction(
      'REPEATABLE READ',
      async (manager) => {
        const row = await this.requireDownload(manager, userId, downloadId);
        await this.assertContentsUnchanged(manager, row);

        return row;
      },
    );

    if (!download.fileId) {
      return { download, url: null };
    }

    const { url } = await this.fileUrlsService.createForZip(
      download.fileId,
      download.fileName,
    );

    return { download, url };
  }

  private async requireDownload(
    manager: EntityManager,
    userId: string,
    downloadId: string,
  ): Promise<Download> {
    const download = await manager.findOneBy(Download, {
      id: downloadId,
      userId,
      expiresAt: MoreThan(new Date()),
    });

    if (!download) {
      throw new AppException(
        HttpStatus.NOT_FOUND,
        ErrorCode.DownloadNotFound,
        'The download does not exist or has expired.',
      );
    }

    return download;
  }

  /** New files do no harm. A file that is gone, moved or changed does. */
  private async assertContentsUnchanged(
    manager: EntityManager,
    { userId, nodeIds, archivedFileIds }: Download,
  ): Promise<void> {
    await this.nodeAccessService.requireNodes(
      manager,
      userId,
      nodeIds,
      NodeRole.Viewer,
    );

    if (archivedFileIds.length === 0) {
      return;
    }

    const items = await this.zipContentsService.find(manager, nodeIds);
    const currentFileIds = new Set(items.map(({ fileId }) => fileId));

    if (archivedFileIds.some((fileId) => !currentFileIds.has(fileId))) {
      throw new AppException(
        HttpStatus.CONFLICT,
        ErrorCode.ChangedMeanwhile,
        'The files have changed. Start a new download.',
      );
    }
  }
}
