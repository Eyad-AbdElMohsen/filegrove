import { Controller, Get } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { CurrentUser } from '../../auth/decorators/current-user.decorator.js';
import { UserResponseDto } from '../dtos/user-response.dto.js';
import type { User } from '../entities/user.entity.js';

@Controller('me')
@ApiBearerAuth()
export class CurrentUserController {
  /** Returns the user the token belongs to. */
  @Get()
  getCurrentUser(@CurrentUser() user: User): UserResponseDto {
    return UserResponseDto.fromUser(user);
  }
}
