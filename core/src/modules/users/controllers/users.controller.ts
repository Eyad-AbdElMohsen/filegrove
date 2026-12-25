import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Put,
} from '@nestjs/common';
import { ApiKeyAccess } from '../../auth/decorators/api-key-access.decorator.js';
import { SaveUserDto } from '../dtos/save-user.dto.js';
import { SaveUsersDto } from '../dtos/save-users.dto.js';
import { UpdateUserDto } from '../dtos/update-user.dto.js';
import { UserListResponseDto } from '../dtos/user-list-response.dto.js';
import { UserParamsDto } from '../dtos/user-params.dto.js';
import { UserResponseDto } from '../dtos/user-response.dto.js';
import { UserStatus } from '../enums/user-status.enum.js';
import { UsersService } from '../services/users.service.js';

/** Called by the host app's backend to manage its users. */
@Controller('users')
@ApiKeyAccess()
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  /** Creates or updates up to 100 users, such as when you add Filegrove. */
  @Put()
  async saveAll(@Body() { users }: SaveUsersDto): Promise<UserListResponseDto> {
    const savedUsers = await this.usersService.saveAll(
      users.map(({ id, name, storageLimitBytes }) => ({
        externalId: id,
        name,
        storageLimitBytes,
      })),
    );

    return UserListResponseDto.fromUsers(savedUsers);
  }

  /** Creates the user, or updates them if they already exist. */
  @Put(':userId')
  async save(
    @Param() { userId }: UserParamsDto,
    @Body() input: SaveUserDto,
  ): Promise<UserResponseDto> {
    const user = await this.usersService.save(userId, input);

    return UserResponseDto.fromUser(user);
  }

  /** Changes only what you send. The user must exist. */
  @Patch(':userId')
  async update(
    @Param() { userId }: UserParamsDto,
    @Body() input: UpdateUserDto,
  ): Promise<UserResponseDto> {
    const user = await this.usersService.update(userId, input);

    return UserResponseDto.fromUser(user);
  }

  /** Blocks the user at once. Their files stay. */
  @Post(':userId/suspend')
  @HttpCode(HttpStatus.OK)
  async suspend(@Param() { userId }: UserParamsDto): Promise<UserResponseDto> {
    const user = await this.usersService.update(userId, {
      status: UserStatus.Suspended,
    });

    return UserResponseDto.fromUser(user);
  }

  /** Reverses a suspension. */
  @Post(':userId/activate')
  @HttpCode(HttpStatus.OK)
  async activate(@Param() { userId }: UserParamsDto): Promise<UserResponseDto> {
    const user = await this.usersService.update(userId, {
      status: UserStatus.Active,
    });

    return UserResponseDto.fromUser(user);
  }
}
