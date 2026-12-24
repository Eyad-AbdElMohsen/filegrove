import { Module } from '@nestjs/common';
import { PermissionsModule } from '../permissions/permissions.module.js';
import { SearchController } from './controllers/search.controller.js';
import { SearchNodesQuery } from './queries/search-nodes.query.js';
import { SearchService } from './services/search.service.js';

@Module({
  imports: [PermissionsModule],
  controllers: [SearchController],
  providers: [SearchNodesQuery, SearchService],
})
export class SearchModule {}
