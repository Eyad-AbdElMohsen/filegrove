import { OnWorkerEvent, Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import type { Job } from 'bullmq';
import { TRASH_QUEUE } from '../constants/trash.constant.js';
import { TrashCleanupService } from '../services/trash-cleanup.service.js';

@Processor(TRASH_QUEUE)
export class TrashCleanupJob extends WorkerHost {
  private readonly logger = new Logger(TrashCleanupJob.name);

  constructor(private readonly trashCleanupService: TrashCleanupService) {
    super();
  }

  async process(): Promise<void> {
    await this.trashCleanupService.deleteExpiredNodes();
  }

  @OnWorkerEvent('failed')
  logFailure(_job: Job | undefined, error: Error): void {
    this.logger.error('Trash cleanup failed', error.stack);
  }

  @OnWorkerEvent('error')
  logWorkerError(error: Error): void {
    this.logger.error('Trash worker error', error.stack);
  }
}
