import {
  ArrayMaxSize,
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsInt,
  Max,
  Min,
} from 'class-validator';
import {
  MAX_PARTS_PER_UPLOAD,
  MAX_SIGNED_PARTS_PER_REQUEST,
} from '../constants/upload.constant.js';

export class SignPartsDto {
  /** Counted from 1. */
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(MAX_SIGNED_PARTS_PER_REQUEST)
  @ArrayUnique()
  @IsInt({ each: true })
  @Min(1, { each: true })
  @Max(MAX_PARTS_PER_UPLOAD, { each: true })
  partNumbers: number[];
}
