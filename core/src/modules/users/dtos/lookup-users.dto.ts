import {
  ArrayMaxSize,
  ArrayNotEmpty,
  ArrayUnique,
  IsArray,
} from 'class-validator';
import { MAX_ITEMS_PER_REQUEST } from '../../../common/constants/request-limits.constant.js';
import { IsUserId } from '../decorators/is-user-id.decorator.js';

export class LookupUsersDto {
  /** The ids of the users in your app. */
  @IsArray()
  @ArrayNotEmpty()
  @ArrayMaxSize(MAX_ITEMS_PER_REQUEST)
  @ArrayUnique()
  @IsUserId({ each: true })
  userIds: string[];
}
