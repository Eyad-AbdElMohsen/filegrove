import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { StorageProvider } from '../../../storage/providers/storage.provider.js';
import { StorageDeletion } from '../../data/entities/storage-deletion.entity.js';
import { getZipKey } from '../../data/utilities/get-zip-key.utility.js';
import { NodeRole } from '../../permissions/enums/node-role.enum.js';
import { NodeAccessService } from '../../permissions/services/node-access.service.js';
import { Download } from '../entities/download.entity.js';
import { DownloadStatus } from '../enums/download-status.enum.js';
import type { ZipEntry } from '../types/zip-entry.type.js';
import { createZipEntries } from '../utilities/create-zip-entries.utility.js';
import { ZipContentsService } from './zip-contents.service.js';
import { ZipStreamService } from './zip-stream.service.js';

@Injectable()
export class BuildZipService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly nodeAccessService: NodeAccessService,
    private readonly zipContentsService: ZipContentsService,
    private readonly zipStreamService: ZipStreamService,
    private readonly storageProvider: StorageProvider,
  ) {}

  /**
   * Every run writes to its own place in storage. So when a job runs twice, the
   * slower run cannot touch the zip that is already in use.
   */
  async build(downloadId: string): Promise<void> {
    const download = await this.dataSource.manager.findOneBy(Download, {
      id: downloadId,
      status: DownloadStatus.Pending,
    });

    if (!download) {
      return;
    }

    const entries = await this.findEntries(download);
    const fileId = randomUUID();

    await this.storageProvider.writeObject(
      getZipKey(fileId),
      this.zipStreamService.create(entries),
      entries.reduce((total, { sizeBytes }) => total + sizeBytes, 0),
    );
    await this.publish(download.id, fileId, entries);
  }

  async markFailed(downloadId: string): Promise<void> {
    await this.dataSource.manager.update(
      Download,
      { id: downloadId, status: DownloadStatus.Pending },
      { status: DownloadStatus.Failed },
    );
  }

  private findEntries({ userId, nodeIds }: Download): Promise<ZipEntry[]> {
    return this.dataSource.transaction('REPEATABLE READ', async (manager) => {
      await this.nodeAccessService.requireNodes(
        manager,
        userId,
        nodeIds,
        NodeRole.Viewer,
      );

      return createZipEntries(
        await this.zipContentsService.find(manager, nodeIds),
      );
    });
  }

  private async publish(
    downloadId: string,
    fileId: string,
    entries: ZipEntry[],
  ): Promise<void> {
    await this.dataSource.transaction(async (manager) => {
      const { affected } = await manager.update(
        Download,
        { id: downloadId, status: DownloadStatus.Pending },
        {
          status: DownloadStatus.Ready,
          fileId,
          archivedFileIds: entries.flatMap((entry) => entry.fileId ?? []),
        },
      );

      if (affected === 0) {
        // The download expired, or another run was faster.
        await manager.insert(StorageDeletion, { fileId, isZip: true });
      }
    });
  }
}
