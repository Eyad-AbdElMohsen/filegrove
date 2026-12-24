import { Module } from '@nestjs/common';
import { AuditEventsController } from './controllers/audit-events.controller.js';
import { AuditEventPageQuery } from './queries/audit-event-page.query.js';
import { AuditService } from './services/audit.service.js';
import { ListAuditEventsService } from './services/list-audit-events.service.js';

@Module({
  controllers: [AuditEventsController],
  providers: [AuditEventPageQuery, AuditService, ListAuditEventsService],
  exports: [AuditService],
})
export class AuditModule {}
