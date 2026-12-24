import { Module } from '@nestjs/common';
import { UsersModule } from '../../users/users.module.js';
import { LinkSettingsQuery } from './queries/link-settings.query.js';
import { NodeAccessQuery } from './queries/node-access.query.js';
import { HiddenParentsService } from './services/hidden-parents.service.js';
import { LinkAccessService } from './services/link-access.service.js';
import { NodeAccessService } from './services/node-access.service.js';
import { SharersService } from './services/sharers.service.js';

@Module({
  imports: [UsersModule],
  providers: [
    HiddenParentsService,
    LinkAccessService,
    LinkSettingsQuery,
    NodeAccessQuery,
    NodeAccessService,
    SharersService,
  ],
  exports: [
    HiddenParentsService,
    LinkAccessService,
    NodeAccessQuery,
    NodeAccessService,
    SharersService,
  ],
})
export class PermissionsModule {}
