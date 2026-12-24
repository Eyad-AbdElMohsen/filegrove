import { UserResponseDto } from '../../../users/dtos/user-response.dto.js';
import type { User } from '../../../users/entities/user.entity.js';
import type { StorageUsage } from '../types/storage-usage.type.js';
import { StorageUsageResponseDto } from './storage-usage-response.dto.js';

export class UserDetailsResponseDto extends UserResponseDto {
  storage: StorageUsageResponseDto;

  static fromDetails(user: User, usage: StorageUsage): UserDetailsResponseDto {
    return Object.assign(UserResponseDto.fromUser(user), {
      storage: StorageUsageResponseDto.fromUsage(usage),
    });
  }
}
