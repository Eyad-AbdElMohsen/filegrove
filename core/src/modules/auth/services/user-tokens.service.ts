import { HttpStatus, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ErrorCode } from '../../../common/enums/error-code.enum.js';
import { AppException } from '../../../common/exceptions/app.exception.js';
import type { User } from '../../users/entities/user.entity.js';
import { UsersService } from '../../users/services/users.service.js';
import { assertActive } from '../../users/utilities/assert-active.utility.js';
import { USER_TOKEN_LIFETIME_SECONDS } from '../constants/auth.constant.js';
import type { IssueUserTokenDto } from '../dtos/issue-user-token.dto.js';
import type { UserTokenResponseDto } from '../dtos/user-token-response.dto.js';
import type { UserTokenPayload } from '../types/user-token-payload.type.js';

@Injectable()
export class UserTokensService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly usersService: UsersService,
  ) {}

  /** With a name, it creates or renames the user first. */
  async issue(
    externalId: string,
    { name }: IssueUserTokenDto,
  ): Promise<UserTokenResponseDto> {
    const user =
      name === undefined
        ? await this.usersService.getByExternalId(externalId)
        : await this.usersService.save(externalId, { name });

    assertActive(user);

    const payload: UserTokenPayload = { sub: user.id };

    return {
      token: await this.jwtService.signAsync(payload),
      expiresInSeconds: USER_TOKEN_LIFETIME_SECONDS,
    };
  }

  /** Loads the user on every request, so a suspension takes effect at once. */
  async authenticate(token: string | undefined): Promise<User> {
    const userId = await this.readUserId(token);
    const user = userId ? await this.usersService.findById(userId) : null;

    if (!user) {
      throw new AppException(
        HttpStatus.UNAUTHORIZED,
        ErrorCode.InvalidUserToken,
        'The user token is missing, expired or not valid.',
      );
    }

    assertActive(user);

    return user;
  }

  private async readUserId(token: string | undefined): Promise<string | null> {
    if (!token) {
      return null;
    }

    try {
      const payload =
        await this.jwtService.verifyAsync<UserTokenPayload>(token);

      return payload.sub;
    } catch {
      return null;
    }
  }
}
