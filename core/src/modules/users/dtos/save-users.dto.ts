import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayNotEmpty,
  ArrayUnique,
  IsArray,
  IsObject,
  ValidateNested,
} from 'class-validator';
import { MAX_ITEMS_PER_REQUEST } from '../../../common/constants/request-limits.constant.js';
import { ListedUserDto } from './listed-user.dto.js';

export class SaveUsersDto {
  @IsArray()
  @ArrayNotEmpty()
  @ArrayMaxSize(MAX_ITEMS_PER_REQUEST)
  @ArrayUnique((user: ListedUserDto | null) => user?.id)
  // A list inside the list has nothing to validate, so it would pass.
  @IsObject({ each: true })
  @ValidateNested({ each: true })
  @Type(() => ListedUserDto)
  users: ListedUserDto[];
}
