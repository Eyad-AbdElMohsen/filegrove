import { Controller, Get, Param } from '@nestjs/common';
import { ApiKeyAccess } from '../../../auth/decorators/api-key-access.decorator.js';
import { UserParamsDto } from '../../../users/dtos/user-params.dto.js';
import { UserDetailsResponseDto } from '../dtos/user-details-response.dto.js';
import { UserDetailsService } from '../services/user-details.service.js';

/** Called by the host app's backend, such as for an admin page. */
@Controller('users/:externalId')
@ApiKeyAccess()
export class UserDetailsController {
  constructor(private readonly userDetailsService: UserDetailsService) {}

  /** Returns the user and how much storage they use. */
  @Get()
  async getUser(
    @Param() { externalId }: UserParamsDto,
  ): Promise<UserDetailsResponseDto> {
    const details = await this.userDetailsService.get(externalId);

    return UserDetailsResponseDto.fromDetails(details);
  }
}
