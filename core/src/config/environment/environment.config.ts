import { Transform, Type } from 'class-transformer';
import type { TransformFnParams } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  Matches,
  Max,
  Min,
  MinLength,
  ValidateIf,
} from 'class-validator';
import { splitList } from '../../common/utilities/split-list.utility.js';
import { MAX_FILE_SIZE_BYTES } from '../../modules/files/uploads/constants/upload.constant.js';
import { NodeEnvironment } from './node-environment.enum.js';

const SECRET_MIN_LENGTH = 32;

const MAX_TRASH_RETENTION_DAYS = 3650;

const STORAGE_URL_OPTIONS = {
  protocols: ['http', 'https'],
  require_protocol: true,
  require_tld: false,
};

/** One key without the other is a mistake. */
function hasStorageKey(config: EnvironmentConfig): boolean {
  return Boolean(
    config.STORAGE_ACCESS_KEY_ID ?? config.STORAGE_SECRET_ACCESS_KEY,
  );
}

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

  /** Signs share links. Changing it breaks every link that exists. */
  @IsString()
  @MinLength(SECRET_MIN_LENGTH)
  SHARE_LINK_SECRET: string;

  /**
   * How many proxies stand in front of the API. They tell us the address of
   * the client, which limits password guessing. Zero when there is none.
   */
  @Type(() => Number)
  @IsInt()
  @Min(0)
  TRUSTED_PROXY_COUNT = 0;

  /** Web origins that may call the API from a browser, separated by commas. */
  @Transform(({ value }: TransformFnParams) => splitList(value))
  @Matches(/^https?:\/\/[^/\s]+$/, {
    each: true,
    message: '$property must list origins such as https://app.example.com',
  })
  ALLOWED_ORIGINS: string[] = [];

  /** The S3 API of your storage. Leave out for Amazon S3. */
  @IsOptional()
  @IsUrl(STORAGE_URL_OPTIONS)
  STORAGE_ENDPOINT?: string;

  /** Where clients reach storage, if that is another address. */
  @IsOptional()
  @IsUrl(STORAGE_URL_OPTIONS)
  STORAGE_PUBLIC_ENDPOINT?: string;

  @IsString()
  @IsNotEmpty()
  STORAGE_REGION = 'us-east-1';

  @IsString()
  @IsNotEmpty()
  STORAGE_BUCKET: string;

  /** Leave both keys out to use the IAM role of the server. */
  @ValidateIf(hasStorageKey)
  @IsString()
  @IsNotEmpty()
  STORAGE_ACCESS_KEY_ID?: string;

  @ValidateIf(hasStorageKey)
  @IsString()
  @IsNotEmpty()
  STORAGE_SECRET_ACCESS_KEY?: string;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(Number.MAX_SAFE_INTEGER)
  DEFAULT_STORAGE_LIMIT_BYTES = 1024 ** 3;

  /** The largest file a user may upload. The default is what storage can take. */
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(MAX_FILE_SIZE_BYTES)
  UPLOAD_MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_BYTES;

  /**
   * What users may upload, such as `image/*` or `application/pdf`, separated by
   * commas. Empty allows everything.
   */
  @Transform(({ value }: TransformFnParams) => splitList(value))
  @Matches(/^[\w!#$&^.+-]+\/(\*|[\w!#$&^.+-]+)$/, {
    each: true,
    message: '$property must list types such as image/* or application/pdf',
  })
  UPLOAD_ALLOWED_MIME_TYPES: string[] = [];

  /** How long items stay in trash before they are deleted for good. */
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(MAX_TRASH_RETENTION_DAYS)
  TRASH_RETENTION_DAYS = 30;
}
