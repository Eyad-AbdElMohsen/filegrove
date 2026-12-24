import { Controller, Param, Post } from '@nestjs/common';
import { UserParamsDto } from '../../users/dtos/user-params.dto.js';
import { ApiKeyAccess } from '../decorators/api-key-access.decorator.js';
import { UserTokenResponseDto } from '../dtos/user-token-response.dto.js';
import { UserTokensService } from '../services/user-tokens.service.js';

@Controller('users/:externalId/tokens')
@ApiKeyAccess()
export class UserTokensController {
  constructor(private readonly userTokensService: UserTokensService) {}

  /** Issues a short-lived token that the host app hands to its frontend. */
  @Post()
  issue(@Param() { externalId }: UserParamsDto): Promise<UserTokenResponseDto> {
    return this.userTokensService.issue(externalId);
  }
}
