import { Module } from '@nestjs/common';
import { AuditModule } from '../audit/audit.module.js';
import { DataModule } from '../data/data.module.js';
import { FoldersController } from './controllers/folders.controller.js';
import { NodesController } from './controllers/nodes.controller.js';
import { BrowseNodesService } from './services/browse-nodes.service.js';
import { CreateFolderService } from './services/create-folder.service.js';
import { MoveNodesService } from './services/move-nodes.service.js';
import { NodeLookupService } from './services/node-lookup.service.js';
import { NodeNamesService } from './services/node-names.service.js';
import { RenameNodeService } from './services/rename-node.service.js';

@Module({
  imports: [AuditModule, DataModule],
  controllers: [FoldersController, NodesController],
  providers: [
    BrowseNodesService,
    CreateFolderService,
    MoveNodesService,
    NodeLookupService,
    NodeNamesService,
    RenameNodeService,
  ],
})
export class NodesModule {}
