import { Module } from '@nestjs/common';
import { NodeAccessQuery } from './queries/node-access.query.js';
import { NodeAccessService } from './services/node-access.service.js';

@Module({
  providers: [NodeAccessQuery, NodeAccessService],
  exports: [NodeAccessQuery, NodeAccessService],
})
export class PermissionsModule {}
