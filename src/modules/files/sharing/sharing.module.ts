import { Module } from '@nestjs/common';
import { UsersModule } from '../../users/users.module.js';
import { AuditModule } from '../audit/audit.module.js';
import { DataModule } from '../data/data.module.js';
import { DownloadsModule } from '../downloads/downloads.module.js';
import { NodesModule } from '../nodes/nodes.module.js';
import { PermissionsModule } from '../permissions/permissions.module.js';
import { GrantsController } from './controllers/grants.controller.js';
import { LinkAccessController } from './controllers/link-access.controller.js';
import { PublicNodesController } from './controllers/public-nodes.controller.js';
import { GrantsService } from './services/grants.service.js';
import { ListMembersService } from './services/list-members.service.js';
import { PublicNodesService } from './services/public-nodes.service.js';
import { SetLinkAccessService } from './services/set-link-access.service.js';

@Module({
  imports: [
    AuditModule,
    DataModule,
    DownloadsModule,
    NodesModule,
    PermissionsModule,
    UsersModule,
  ],
  controllers: [GrantsController, LinkAccessController, PublicNodesController],
  providers: [
    GrantsService,
    ListMembersService,
    PublicNodesService,
    SetLinkAccessService,
  ],
})
export class SharingModule {}
