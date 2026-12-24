import { IsOptional } from 'class-validator';
import { PageQueryDto } from '../../../../common/dtos/page-query.dto.js';
import { IsId } from '../../../../common/decorators/is-id.decorator.js';

export class AuditEventsQueryDto extends PageQueryDto {
  /**
   * Only events that name this item. Also works after it is deleted. What
   * happens to a folder above it is an event of that folder.
   */
  @IsOptional()
  @IsId()
  nodeId?: string;
}
