import { Module } from '@nestjs/common';
import { FolderPageQuery } from './queries/folder-page.query.js';
import { LockDrivesQuery } from './queries/lock-drives.query.js';
import { NodeAncestorIdsQuery } from './queries/node-ancestor-ids.query.js';
import { PlaceNodesQuery } from './queries/place-nodes.query.js';
import { RelatedDrivesQuery } from './queries/related-drives.query.js';
import { SiblingNamesQuery } from './queries/sibling-names.query.js';
import { UpdateSubtreesQuery } from './queries/update-subtrees.query.js';
import { DriveLocksService } from './services/drive-locks.service.js';
import { InsertNodeService } from './services/insert-node.service.js';
import { NodeNamesService } from './services/node-names.service.js';
import { PlaceNodesService } from './services/place-nodes.service.js';

@Module({
  providers: [
    DriveLocksService,
    FolderPageQuery,
    InsertNodeService,
    LockDrivesQuery,
    NodeAncestorIdsQuery,
    NodeNamesService,
    PlaceNodesQuery,
    PlaceNodesService,
    RelatedDrivesQuery,
    SiblingNamesQuery,
    UpdateSubtreesQuery,
  ],
  exports: [
    DriveLocksService,
    FolderPageQuery,
    InsertNodeService,
    NodeAncestorIdsQuery,
    NodeNamesService,
    PlaceNodesService,
  ],
})
export class DataModule {}
