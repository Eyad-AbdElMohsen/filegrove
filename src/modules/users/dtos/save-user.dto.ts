import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, Max, Min, ValidateIf } from 'class-validator';
import { IsDisplayText } from '../../../common/decorators/is-display-text.decorator.js';
import { USER_NAME_MAX_LENGTH } from '../constants/user-limits.constant.js';

export class SaveUserDto {
  @IsDisplayText(USER_NAME_MAX_LENGTH)
  name: string;

  @ApiPropertyOptional({
    description:
      'When left out, a new user gets the default limit and an existing user keeps their limit.',
  })
  // Unlike IsOptional, this still rejects null.
  @ValidateIf((user: SaveUserDto) => user.storageLimitBytes !== undefined)
  @IsInt()
  @Min(0)
  @Max(Number.MAX_SAFE_INTEGER)
  storageLimitBytes?: number;
}
