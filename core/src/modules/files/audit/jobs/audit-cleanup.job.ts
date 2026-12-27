import { OnWorkerEvent, Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import type { Job } from 'bullmq';
import { AUDIT_QUEUE } from '../constants/audit-cleanup.constant.js';
import { AuditCleanupService } from '../services/audit-cleanup.service.js';

@Processor(AUDIT_QUEUE)
export class AuditCleanupJob extends WorkerHost {
  private readonly logger = new Logger(AuditCleanupJob.name);

  constructor(private readonly auditCleanupService: AuditCleanupService) {
    super();
  }

  async process(): Promise<void> {
    await this.auditCleanupService.deleteExpiredEvents();
  }

  @OnWorkerEvent('failed')
  logFailure(_job: Job | undefined, error: Error): void {
    this.logger.error('Audit cleanup failed', error.stack);
  }

  @OnWorkerEvent('error')
  logWorkerError(error: Error): void {
    this.logger.error('Audit worker error', error.stack);
  }
}
