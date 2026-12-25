import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
} from '@nestjs/common';
import { ApiKeyAccess } from '../../../auth/decorators/api-key-access.decorator.js';
import { LookupUsersDto } from '../../../users/dtos/lookup-users.dto.js';
import { UserParamsDto } from '../../../users/dtos/user-params.dto.js';
import { UserDetailsListResponseDto } from '../dtos/user-details-list-response.dto.js';
import { UserDetailsResponseDto } from '../dtos/user-details-response.dto.js';
import { UserDetailsService } from '../services/user-details.service.js';

/** Called by the host app's backend, such as for an admin page. */
@Controller('users')
@ApiKeyAccess()
export class UserDetailsController {
  constructor(private readonly userDetailsService: UserDetailsService) {}

  /** Returns the user and how much storage they use. */
  @Get(':userId')
  async getUser(
    @Param() { userId }: UserParamsDto,
  ): Promise<UserDetailsResponseDto> {
    const details = await this.userDetailsService.get(userId);

    return UserDetailsResponseDto.fromDetails(details);
  }

  /** The same for up to 100 users. Leaves out those that do not exist. */
  @Post('lookup')
  @HttpCode(HttpStatus.OK)
  async lookUp(
    @Body() { userIds }: LookupUsersDto,
  ): Promise<UserDetailsListResponseDto> {
    const users = await this.userDetailsService.find(userIds);

    return UserDetailsListResponseDto.fromList(users);
  }
}
