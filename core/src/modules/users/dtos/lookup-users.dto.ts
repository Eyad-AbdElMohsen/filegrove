import {
  ArrayMaxSize,
  ArrayNotEmpty,
  ArrayUnique,
  IsArray,
  IsString,
} from 'class-validator';
import { MAX_ITEMS_PER_REQUEST } from '../../../common/constants/request-limits.constant.js';

export class LookupUsersDto {
  /** The ids of the users in your app. */
  @IsArray()
  @ArrayNotEmpty()
  @ArrayMaxSize(MAX_ITEMS_PER_REQUEST)
  @ArrayUnique()
  @IsString({ each: true })
  userIds: string[];
}
