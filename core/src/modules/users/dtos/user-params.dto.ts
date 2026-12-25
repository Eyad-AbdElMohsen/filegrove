import { IsUserId } from '../decorators/is-user-id.decorator.js';

export class UserParamsDto {
  /** The user's id in your app. */
  @IsUserId()
  userId: string;
}
