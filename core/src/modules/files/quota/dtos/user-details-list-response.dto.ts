import type { UserDetails } from '../types/user-details.type.js';
import { UserDetailsResponseDto } from './user-details-response.dto.js';

export class UserDetailsListResponseDto {
  items: UserDetailsResponseDto[];

  static fromList(users: UserDetails[]): UserDetailsListResponseDto {
    return {
      items: users.map((details) =>
        UserDetailsResponseDto.fromDetails(details),
      ),
    };
  }
}
