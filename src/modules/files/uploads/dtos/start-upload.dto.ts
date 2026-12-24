import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { IsId } from '../../../../common/decorators/is-id.decorator.js';
import { IsNodeName } from '../../nodes/decorators/is-node-name.decorator.js';
import {
  DEFAULT_MIME_TYPE,
  MAX_FILE_SIZE_BYTES,
} from '../constants/upload.constant.js';

const MIME_TYPE_PATTERN = /^[\w!#$&^.+-]+\/[\w!#$&^.+-]+$/;
const MAX_MIME_TYPE_LENGTH = 255;

export class StartUploadDto {
  @IsNodeName()
  fileName: string;

  /** Leave out to upload to the drive root. */
  @IsOptional()
  @IsId()
  parentId?: string | null;

  /** The exact size. Storage accepts nothing else. */
  @IsInt()
  @Min(0)
  @Max(MAX_FILE_SIZE_BYTES)
  sizeBytes: number;

  /** Such as `image/png`, without parameters. */
  @ApiPropertyOptional()
  @IsString()
  @MaxLength(MAX_MIME_TYPE_LENGTH)
  @Matches(MIME_TYPE_PATTERN)
  mimeType: string = DEFAULT_MIME_TYPE;

  /**
   * A new UUID for each upload. When no answer arrives, send the same request
   * again: it returns the same upload and takes no space twice.
   */
  @IsOptional()
  @IsId()
  requestId?: string | null;
}
