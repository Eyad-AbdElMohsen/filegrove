import { Body, Controller, Get, Patch } from '@nestjs/common';
import { ApiKeyAccess } from '../../../auth/decorators/api-key-access.decorator.js';
import { AuditRetentionResponseDto } from '../dtos/audit-retention-response.dto.js';
import { UpdateAuditRetentionDto } from '../dtos/update-audit-retention.dto.js';
import { AuditRetentionService } from '../services/audit-retention.service.js';

/** Called by the host app's backend to decide how long the history stays. */
@Controller('audit-retention')
@ApiKeyAccess()
export class AuditRetentionController {
  constructor(private readonly auditRetentionService: AuditRetentionService) {}

  /** Tells how many days events stay. Null means forever. */
  @Get()
  async find(): Promise<AuditRetentionResponseDto> {
    return AuditRetentionResponseDto.fromRetentions(
      await this.auditRetentionService.find(),
    );
  }

  /** Changes only what you send. Older events are deleted once a day. */
  @Patch()
  async update(
    @Body() input: UpdateAuditRetentionDto,
  ): Promise<AuditRetentionResponseDto> {
    return AuditRetentionResponseDto.fromRetentions(
      await this.auditRetentionService.update(input),
    );
  }
}
