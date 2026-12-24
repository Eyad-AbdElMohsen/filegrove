import { OnWorkerEvent, Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import type { Job } from 'bullmq';
import { STORAGE_CLEANUP_QUEUE } from '../constants/storage-cleanup.constant.js';
import { StorageCleanupService } from '../services/storage-cleanup.service.js';

@Processor(STORAGE_CLEANUP_QUEUE)
export class StorageCleanupJob extends WorkerHost {
  private readonly logger = new Logger(StorageCleanupJob.name);

  constructor(private readonly storageCleanupService: StorageCleanupService) {
    super();
  }

  async process(): Promise<void> {
    await this.storageCleanupService.cleanUp();
  }

  @OnWorkerEvent('failed')
  logFailure(_job: Job | undefined, error: Error): void {
    this.logger.error('Storage cleanup failed', error.stack);
  }

  @OnWorkerEvent('error')
  logWorkerError(error: Error): void {
    this.logger.error('Storage cleanup worker error', error.stack);
  }
}
