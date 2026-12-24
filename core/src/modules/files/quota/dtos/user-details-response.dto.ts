import { UserResponseDto } from '../../../users/dtos/user-response.dto.js';
import type { UserDetails } from '../types/user-details.type.js';
import { StorageUsageResponseDto } from './storage-usage-response.dto.js';

export class UserDetailsResponseDto extends UserResponseDto {
  storage: StorageUsageResponseDto;

  static fromDetails({ user, usage }: UserDetails): UserDetailsResponseDto {
    return Object.assign(UserResponseDto.fromUser(user), {
      storage: StorageUsageResponseDto.fromUsage(usage),
    });
  }
}
