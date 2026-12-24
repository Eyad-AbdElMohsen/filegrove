import type { User } from '../entities/user.entity.js';
import { UserStatus } from '../enums/user-status.enum.js';

export class UserResponseDto {
  id: string;

  externalId: string;

  name: string;

  status: UserStatus;

  storageLimitBytes: number;

  static fromUser(user: User): UserResponseDto {
    return {
      id: user.id,
      externalId: user.externalId,
      name: user.name,
      status: user.status,
      storageLimitBytes: user.storageLimitBytes,
    };
  }
}
