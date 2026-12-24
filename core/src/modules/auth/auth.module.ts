import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import type { JwtModuleOptions } from '@nestjs/jwt';
import { EnvironmentConfig } from '../../config/environment/environment.config.js';
import { UsersModule } from '../users/users.module.js';
import {
  USER_TOKEN_ALGORITHM,
  USER_TOKEN_ISSUER,
  USER_TOKEN_LIFETIME_SECONDS,
} from './constants/auth.constant.js';
import { UserTokensController } from './controllers/user-tokens.controller.js';
import { AccessGuard } from './guards/access.guard.js';
import { ApiKeyService } from './services/api-key.service.js';
import { UserTokensService } from './services/user-tokens.service.js';

@Module({
  imports: [
    UsersModule,
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (
        config: ConfigService<EnvironmentConfig, true>,
      ): JwtModuleOptions => ({
        secret: config.get('USER_TOKEN_SECRET', { infer: true }),
        signOptions: {
          algorithm: USER_TOKEN_ALGORITHM,
          issuer: USER_TOKEN_ISSUER,
          expiresIn: USER_TOKEN_LIFETIME_SECONDS,
        },
        verifyOptions: {
          algorithms: [USER_TOKEN_ALGORITHM],
          issuer: USER_TOKEN_ISSUER,
        },
      }),
    }),
  ],
  controllers: [UserTokensController],
  providers: [
    ApiKeyService,
    UserTokensService,
    { provide: APP_GUARD, useClass: AccessGuard },
  ],
})
export class AuthModule {}
