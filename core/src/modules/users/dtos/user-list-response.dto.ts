import type { User } from '../entities/user.entity.js';
import { UserResponseDto } from './user-response.dto.js';

export class UserListResponseDto {
  items: UserResponseDto[];

  static fromUsers(users: User[]): UserListResponseDto {
    return { items: users.map((user) => UserResponseDto.fromUser(user)) };
  }
}
