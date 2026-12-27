import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { SchedulesModule } from '../../schedules/schedules.module.js';
import { AUDIT_QUEUE } from './constants/audit-cleanup.constant.js';
import { AuditEventsController } from './controllers/audit-events.controller.js';
import { AuditRetentionController } from './controllers/audit-retention.controller.js';
import { AuditCleanupJob } from './jobs/audit-cleanup.job.js';
import { AuditEventPageQuery } from './queries/audit-event-page.query.js';
import { DeleteExpiredEventsQuery } from './queries/delete-expired-events.query.js';
import { AuditCleanupService } from './services/audit-cleanup.service.js';
import { AuditRetentionService } from './services/audit-retention.service.js';
import { AuditScheduleService } from './services/audit-schedule.service.js';
import { AuditService } from './services/audit.service.js';
import { ListAuditEventsService } from './services/list-audit-events.service.js';

@Module({
  imports: [SchedulesModule, BullModule.registerQueue({ name: AUDIT_QUEUE })],
  controllers: [AuditEventsController, AuditRetentionController],
  providers: [
    AuditCleanupJob,
    AuditCleanupService,
    AuditEventPageQuery,
    AuditRetentionService,
    AuditScheduleService,
    AuditService,
    DeleteExpiredEventsQuery,
    ListAuditEventsService,
  ],
  exports: [AuditService],
})
export class AuditModule {}
