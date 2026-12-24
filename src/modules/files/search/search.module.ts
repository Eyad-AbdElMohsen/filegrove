import { Module } from '@nestjs/common';
import { NodesModule } from '../nodes/nodes.module.js';
import { SearchController } from './controllers/search.controller.js';
import { SearchNodesQuery } from './queries/search-nodes.query.js';
import { SearchService } from './services/search.service.js';

@Module({
  imports: [NodesModule],
  controllers: [SearchController],
  providers: [SearchNodesQuery, SearchService],
})
export class SearchModule {}
