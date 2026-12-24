import { IsString, Matches, MaxLength, ValidateIf } from 'class-validator';
import { PASSWORD_MAX_LENGTH } from '../constants/share-link.constant.js';

export class OpenShareLinkDto {
  /** From the address of your share page. In the body, so logs never have it. */
  @IsString()
  @Matches(/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}\.[\w-]{43}$/, {
    message: '$property must be a share link token',
  })
  token: string;

  @ValidateIf(({ password }: OpenShareLinkDto) => password !== undefined)
  @IsString()
  @MaxLength(PASSWORD_MAX_LENGTH)
  password?: string;
}
