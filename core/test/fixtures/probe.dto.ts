import { Type } from 'class-transformer';
import { ValidateNested } from 'class-validator';
import { ProbeItemDto } from './probe-item.dto.js';

export class ProbeDto {
  @ValidateNested()
  @Type(() => ProbeItemDto)
  item: ProbeItemDto;
}
