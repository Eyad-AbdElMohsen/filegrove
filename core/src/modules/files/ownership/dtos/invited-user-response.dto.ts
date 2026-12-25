import type { User } from '../../../users/entities/user.entity.js';

export class InvitedUserResponseDto {
  /** The user's id in your app. */
  id: string;

  name: string;

  static fromUser({ externalId, name }: User): InvitedUserResponseDto {
    return { id: externalId, name };
  }
}
