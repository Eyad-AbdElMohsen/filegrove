import type { User } from '../entities/user.entity.js';
import { UserStatus } from '../enums/user-status.enum.js';

export class UserResponseDto {
  /** The user's id in your app. */
  id: string;

  name: string;

  status: UserStatus;

  storageLimitBytes: number;

  static fromUser(user: User): UserResponseDto {
    return {
      id: user.externalId,
      name: user.name,
      status: user.status,
      storageLimitBytes: user.storageLimitBytes,
    };
  }
}
