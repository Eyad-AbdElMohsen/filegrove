import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import { Disposition } from '../enums/disposition.enum.js';

export class FileUrlQueryDto {
  /** `inline` shows the file, and works only for types that are safe to show. */
  @ApiPropertyOptional()
  @IsEnum(Disposition)
  disposition: Disposition = Disposition.Attachment;
}
