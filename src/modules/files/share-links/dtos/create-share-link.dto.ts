import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsOptional,
  IsString,
  Length,
  MinDate,
} from 'class-validator';
import {
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
} from '../constants/share-link.constant.js';

export class CreateShareLinkDto {
  /** Null or left out for a link without a password. */
  @IsOptional()
  @IsString()
  @Length(PASSWORD_MIN_LENGTH, PASSWORD_MAX_LENGTH)
  password?: string | null;

  /** Null or left out for a link that does not expire. */
  @IsOptional()
  @Type(() => Date)
  @MinDate(() => new Date(), { message: '$property must be in the future' })
  expiresAt?: Date | null;

  @IsBoolean()
  allowDownload: boolean;
}
