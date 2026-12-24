import { HttpStatus, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ErrorCode } from '../../../common/enums/error-code.enum.js';
import { AppException } from '../../../common/exceptions/app.exception.js';
import type { User } from '../../users/entities/user.entity.js';
import { UserStatus } from '../../users/enums/user-status.enum.js';
import { UsersService } from '../../users/services/users.service.js';
import { USER_TOKEN_LIFETIME_SECONDS } from '../constants/auth.constant.js';
import type { UserTokenResponseDto } from '../dtos/user-token-response.dto.js';
import type { UserTokenPayload } from '../types/user-token-payload.type.js';

@Injectable()
export class UserTokensService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly usersService: UsersService,
  ) {}

  async issue(externalId: string): Promise<UserTokenResponseDto> {
    const user = await this.usersService.getByExternalId(externalId);

    this.assertActive(user);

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

    this.assertActive(user);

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

  private assertActive(user: User): void {
    if (user.status !== UserStatus.Active) {
      throw new AppException(
        HttpStatus.FORBIDDEN,
        ErrorCode.UserSuspended,
        'The user is suspended.',
      );
    }
  }
}
