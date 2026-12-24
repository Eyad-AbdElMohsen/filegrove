import { Module } from '@nestjs/common';
import { UsersModule } from '../../users/users.module.js';
import { AuditModule } from '../audit/audit.module.js';
import { DataModule } from '../data/data.module.js';
import { PermissionsModule } from '../permissions/permissions.module.js';
import { StarsModule } from '../stars/stars.module.js';
import { FoldersController } from './controllers/folders.controller.js';
import { NodesController } from './controllers/nodes.controller.js';
import { AncestorsQuery } from './queries/ancestors.query.js';
import { RecentNodesPageQuery } from './queries/recent-nodes-page.query.js';
import { SharedNodesPageQuery } from './queries/shared-nodes-page.query.js';
import { StarredNodesPageQuery } from './queries/starred-nodes-page.query.js';
import { TrashPageQuery } from './queries/trash-page.query.js';
import { BreadcrumbsService } from './services/breadcrumbs.service.js';
import { BrowseNodesService } from './services/browse-nodes.service.js';
import { CreateFolderService } from './services/create-folder.service.js';
import { FolderContentsService } from './services/folder-contents.service.js';
import { GroupNodesService } from './services/group-nodes.service.js';
import { ListSectionService } from './services/list-section.service.js';
import { MoveNodesService } from './services/move-nodes.service.js';
import { MovePermissionsService } from './services/move-permissions.service.js';
import { NodeViewsService } from './services/node-views.service.js';
import { RenameNodeService } from './services/rename-node.service.js';

@Module({
  imports: [
    AuditModule,
    DataModule,
    PermissionsModule,
    StarsModule,
    UsersModule,
  ],
  controllers: [FoldersController, NodesController],
  providers: [
    AncestorsQuery,
    BreadcrumbsService,
    NodeViewsService,
    BrowseNodesService,
    CreateFolderService,
    FolderContentsService,
    MoveNodesService,
    MovePermissionsService,
    GroupNodesService,
    ListSectionService,
    RecentNodesPageQuery,
    SharedNodesPageQuery,
    StarredNodesPageQuery,
    TrashPageQuery,
    RenameNodeService,
  ],
  exports: [FolderContentsService, NodeViewsService],
})
export class NodesModule {}
