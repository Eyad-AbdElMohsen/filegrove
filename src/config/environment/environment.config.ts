import { Transform, Type } from 'class-transformer';
import type { TransformFnParams } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsString,
  IsUrl,
  Matches,
  Max,
  Min,
  MinLength,
} from 'class-validator';
import { splitList } from '../../common/utilities/split-list.utility.js';
import { NodeEnvironment } from './node-environment.enum.js';

const SECRET_MIN_LENGTH = 32;

export class EnvironmentConfig {
  @IsEnum(NodeEnvironment)
  NODE_ENV: NodeEnvironment = NodeEnvironment.Production;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(65535)
  PORT = 3000;

  @IsUrl({
    protocols: ['postgres', 'postgresql'],
    require_protocol: true,
    require_tld: false,
  })
  DATABASE_URL: string;

  /** Shared with the host app's backend. */
  @IsString()
  @MinLength(SECRET_MIN_LENGTH)
  @Matches(/^[\x21-\x7e]*$/, {
    message: '$property must contain visible ASCII characters only',
  })
  API_KEY: string;

  /** Signs user tokens. Changing it ends every open session. */
  @IsString()
  @MinLength(SECRET_MIN_LENGTH)
  USER_TOKEN_SECRET: string;

  /** Web origins that may call the API from a browser, separated by commas. */
  @Transform(({ value }: TransformFnParams) => splitList(value))
  @Matches(/^https?:\/\/[^/\s]+$/, {
    each: true,
    message: '$property must list origins such as https://app.example.com',
  })
  ALLOWED_ORIGINS: string[] = [];

  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(Number.MAX_SAFE_INTEGER)
  DEFAULT_STORAGE_LIMIT_BYTES = 1024 ** 3;
}
