import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import { PageQueryDto } from '../../../../common/dtos/page-query.dto.js';
import { SortOrder } from '../enums/sort-order.enum.js';

export class StoredFilesQueryDto extends PageQueryDto {
  /** By size. The largest files come first by default. */
  @ApiPropertyOptional()
  @IsEnum(SortOrder)
  order: SortOrder = SortOrder.Descending;
}
