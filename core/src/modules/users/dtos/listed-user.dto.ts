import { IsUserId } from '../decorators/is-user-id.decorator.js';
import { SaveUserDto } from './save-user.dto.js';

export class ListedUserDto extends SaveUserDto {
  /** The user's id in your app. */
  @IsUserId()
  id: string;
}
