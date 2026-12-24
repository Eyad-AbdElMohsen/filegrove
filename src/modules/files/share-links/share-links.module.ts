import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import type { JwtModuleOptions } from '@nestjs/jwt';
import { ThrottlerModule, minutes } from '@nestjs/throttler';
import { EnvironmentConfig } from '../../../config/environment/environment.config.js';
import { AuditModule } from '../audit/audit.module.js';
import { DataModule } from '../data/data.module.js';
import { DownloadsModule } from '../downloads/downloads.module.js';
import { NodesModule } from '../nodes/nodes.module.js';
import { PermissionsModule } from '../permissions/permissions.module.js';
import {
  OPEN_ATTEMPTS_PER_MINUTE,
  VISITOR_TOKEN_ALGORITHM,
  VISITOR_TOKEN_LIFETIME_SECONDS,
} from './constants/share-link.constant.js';
import { PublicShareLinksController } from './controllers/public-share-links.controller.js';
import { ShareLinksController } from './controllers/share-links.controller.js';
import { ShareLinkPageQuery } from './queries/share-link-page.query.js';
import { ActiveShareLinksService } from './services/active-share-links.service.js';
import { ListShareLinksService } from './services/list-share-links.service.js';
import { ManageShareLinksService } from './services/manage-share-links.service.js';
import { OpenShareLinkService } from './services/open-share-link.service.js';
import { ShareLinkTokensService } from './services/share-link-tokens.service.js';
import { VisitorNodesService } from './services/visitor-nodes.service.js';
import { VisitorTokensService } from './services/visitor-tokens.service.js';

@Module({
  imports: [
    AuditModule,
    DataModule,
    DownloadsModule,
    NodesModule,
    PermissionsModule,
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (
        config: ConfigService<EnvironmentConfig, true>,
      ): JwtModuleOptions => ({
        secret: config.get('SHARE_LINK_SECRET', { infer: true }),
        signOptions: {
          algorithm: VISITOR_TOKEN_ALGORITHM,
          expiresIn: VISITOR_TOKEN_LIFETIME_SECONDS,
        },
        verifyOptions: { algorithms: [VISITOR_TOKEN_ALGORITHM] },
      }),
    }),
    ThrottlerModule.forRoot([
      { ttl: minutes(1), limit: OPEN_ATTEMPTS_PER_MINUTE },
    ]),
  ],
  controllers: [ShareLinksController, PublicShareLinksController],
  providers: [
    ActiveShareLinksService,
    ListShareLinksService,
    ManageShareLinksService,
    OpenShareLinkService,
    ShareLinkPageQuery,
    ShareLinkTokensService,
    VisitorNodesService,
    VisitorTokensService,
  ],
})
export class ShareLinksModule {}
