import type { User } from '../../../users/entities/user.entity.js';

export class InvitedUserResponseDto {
  externalId: string;

  name: string;

  static fromUser({ externalId, name }: User): InvitedUserResponseDto {
    return { externalId, name };
  }
}
