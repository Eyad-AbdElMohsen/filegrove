import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
} from '@nestjs/common';
import { ApiKeyAccess } from '../../auth/decorators/api-key-access.decorator.js';
import { SaveUserDto } from '../dtos/save-user.dto.js';
import { UserParamsDto } from '../dtos/user-params.dto.js';
import { UserResponseDto } from '../dtos/user-response.dto.js';
import { UserStatus } from '../enums/user-status.enum.js';
import { UsersService } from '../services/users.service.js';

/** Called by the host app's backend to manage its users. */
@Controller('users/:externalId')
@ApiKeyAccess()
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  /** Creates the user, or updates them if they already exist. */
  @Put()
  async save(
    @Param() { externalId }: UserParamsDto,
    @Body() input: SaveUserDto,
  ): Promise<UserResponseDto> {
    const user = await this.usersService.save(externalId, input);

    return UserResponseDto.fromUser(user);
  }

  /** Blocks the user at once. Their files stay. */
  @Post('suspend')
  @HttpCode(HttpStatus.OK)
  async suspend(
    @Param() { externalId }: UserParamsDto,
  ): Promise<UserResponseDto> {
    const user = await this.usersService.setStatus(
      externalId,
      UserStatus.Suspended,
    );

    return UserResponseDto.fromUser(user);
  }

  /** Reverses a suspension. */
  @Post('activate')
  @HttpCode(HttpStatus.OK)
  async activate(
    @Param() { externalId }: UserParamsDto,
  ): Promise<UserResponseDto> {
    const user = await this.usersService.setStatus(
      externalId,
      UserStatus.Active,
    );

    return UserResponseDto.fromUser(user);
  }
}
