import { Injectable } from '@nestjs/common';
import { DataSource, In, MoreThan } from 'typeorm';
import { StorageProvider } from '../../../storage/providers/storage.provider.js';
import { StorageDeletion } from '../../data/entities/storage-deletion.entity.js';
import { getFileKey } from '../../data/utilities/get-file-key.utility.js';
import { getZipKey } from '../../data/utilities/get-zip-key.utility.js';
import { ExpireDownloadsQuery } from '../../downloads/queries/expire-downloads.query.js';
import { STORAGE_CLEANUP_BATCH_SIZE } from '../constants/storage-cleanup.constant.js';
import { CloseUploadsQuery } from '../queries/close-uploads.query.js';

@Injectable()
export class StorageCleanupService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly closeUploadsQuery: CloseUploadsQuery,
    private readonly expireDownloadsQuery: ExpireDownloadsQuery,
    private readonly storageProvider: StorageProvider,
  ) {}

  /**
   * Closes expired uploads and zips, then deletes all bytes nobody needs. One
   * file that storage cannot delete does not hold up the others. The next run
   * retries it.
   */
  async cleanUp(): Promise<void> {
    await this.closeUploadsQuery.closeExpired(this.dataSource.manager);
    await this.expireDownloadsQuery.execute(this.dataSource.manager);

    let batch = await this.findBatch();
    let failureCount = 0;

    while (batch.length > 0) {
      // One batch after another limits the requests to storage.
      // eslint-disable-next-line no-await-in-loop
      failureCount += await this.deleteBatch(batch);
      // eslint-disable-next-line no-await-in-loop
      batch = await this.findBatch(batch.at(-1)?.fileId);
    }

    if (failureCount > 0) {
      throw new Error(
        `Storage failed to delete ${failureCount.toString()} files`,
      );
    }
  }

  private findBatch(afterFileId?: string): Promise<StorageDeletion[]> {
    return this.dataSource.manager.find(StorageDeletion, {
      where: afterFileId ? { fileId: MoreThan(afterFileId) } : {},
      order: { fileId: 'ASC' },
      take: STORAGE_CLEANUP_BATCH_SIZE,
    });
  }

  /** Returns how many files storage failed to delete. */
  private async deleteBatch(batch: StorageDeletion[]): Promise<number> {
    const results = await Promise.allSettled(
      batch.map((deletion) => this.deleteBytes(deletion)),
    );
    const deletedIds = results.flatMap((result) =>
      result.status === 'fulfilled' ? result.value : [],
    );

    await this.dataSource.manager.delete(StorageDeletion, {
      fileId: In(deletedIds),
    });

    return batch.length - deletedIds.length;
  }

  private async deleteBytes({
    fileId,
    storageUploadId,
    isZip,
  }: StorageDeletion): Promise<string> {
    const key = isZip ? getZipKey(fileId) : getFileKey(fileId);

    if (storageUploadId) {
      // Goes first, so the upload cannot become an object after the delete.
      await this.storageProvider.abortUpload({
        key,
        uploadId: storageUploadId,
      });
    }

    await this.storageProvider.deleteObject(key);

    return fileId;
  }
}
