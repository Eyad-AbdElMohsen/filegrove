import { Module } from '@nestjs/common';
import { FolderPageQuery } from './queries/folder-page.query.js';
import { LockDriveQuery } from './queries/lock-drive.query.js';
import { NodeAncestorIdsQuery } from './queries/node-ancestor-ids.query.js';
import { PlaceNodesQuery } from './queries/place-nodes.query.js';
import { SiblingNamesQuery } from './queries/sibling-names.query.js';
import { UpdateSubtreeDepthsQuery } from './queries/update-subtree-depths.query.js';

const QUERIES = [
  FolderPageQuery,
  LockDriveQuery,
  NodeAncestorIdsQuery,
  PlaceNodesQuery,
  SiblingNamesQuery,
  UpdateSubtreeDepthsQuery,
];

@Module({ providers: QUERIES, exports: QUERIES })
export class DataModule {}
