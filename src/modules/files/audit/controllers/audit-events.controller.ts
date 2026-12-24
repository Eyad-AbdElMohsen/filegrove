import { Controller, Get, Query } from '@nestjs/common';
import { ApiKeyAccess } from '../../../auth/decorators/api-key-access.decorator.js';
import { AuditEventPageResponseDto } from '../dtos/audit-event-page-response.dto.js';
import { AuditEventsQueryDto } from '../dtos/audit-events-query.dto.js';
import { ListAuditEventsService } from '../services/list-audit-events.service.js';

/** Called by the host app's backend. Users never see the history. */
@Controller('audit-events')
@ApiKeyAccess()
export class AuditEventsController {
  constructor(
    private readonly listAuditEventsService: ListAuditEventsService,
  ) {}

  /** Lists who changed what, newest first. */
  @Get()
  async list(
    @Query() query: AuditEventsQueryDto,
  ): Promise<AuditEventPageResponseDto> {
    const page = await this.listAuditEventsService.list(query);

    return AuditEventPageResponseDto.fromPage(page);
  }
}
