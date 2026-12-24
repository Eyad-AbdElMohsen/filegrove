import { Controller, Get, Param } from '@nestjs/common';
import { ApiKeyAccess } from '../../../auth/decorators/api-key-access.decorator.js';
import { UserParamsDto } from '../../../users/dtos/user-params.dto.js';
import { UsersService } from '../../../users/services/users.service.js';
import { UserDetailsResponseDto } from '../dtos/user-details-response.dto.js';
import { StoredFilesService } from '../services/stored-files.service.js';

/** Called by the host app's backend, such as for an admin page. */
@Controller('users/:externalId')
@ApiKeyAccess()
export class UserDetailsController {
  constructor(
    private readonly usersService: UsersService,
    private readonly storedFilesService: StoredFilesService,
  ) {}

  /** Returns the user and how much storage they use. */
  @Get()
  async getUser(
    @Param() { externalId }: UserParamsDto,
  ): Promise<UserDetailsResponseDto> {
    const user = await this.usersService.getByExternalId(externalId);
    const usage = await this.storedFilesService.getUsage(user.id);

    return UserDetailsResponseDto.fromDetails(user, usage);
  }
}
