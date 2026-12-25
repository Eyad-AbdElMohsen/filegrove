import { Body, Controller, Param, Post } from '@nestjs/common';
import { UserParamsDto } from '../../users/dtos/user-params.dto.js';
import { ApiBody } from '@nestjs/swagger';
import { ApiKeyAccess } from '../decorators/api-key-access.decorator.js';
import { IssueUserTokenDto } from '../dtos/issue-user-token.dto.js';
import { UserTokenResponseDto } from '../dtos/user-token-response.dto.js';
import { UserTokensService } from '../services/user-tokens.service.js';

@Controller('users/:userId/tokens')
@ApiKeyAccess()
export class UserTokensController {
  constructor(private readonly userTokensService: UserTokensService) {}

  /**
   * Issues a token that lasts 15 minutes, for your frontend. Send the name to
   * create the user, or to rename them, in the same call.
   */
  @Post()
  @ApiBody({ type: IssueUserTokenDto, required: false })
  issue(
    @Param() { userId }: UserParamsDto,
    @Body() input: IssueUserTokenDto,
  ): Promise<UserTokenResponseDto> {
    return this.userTokensService.issue(userId, input);
  }
}
