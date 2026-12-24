import { Controller, Get, Query } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { CurrentUser } from '../../../auth/decorators/current-user.decorator.js';
import type { User } from '../../../users/entities/user.entity.js';
import { NodePageResponseDto } from '../../nodes/dtos/node-page-response.dto.js';
import { SearchQueryDto } from '../dtos/search-query.dto.js';
import { SearchService } from '../services/search.service.js';

@Controller('search')
@ApiBearerAuth()
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  /** Finds items by name in your files and in everything shared with you. */
  @Get()
  async search(
    @CurrentUser() user: User,
    @Query() query: SearchQueryDto,
  ): Promise<NodePageResponseDto> {
    const page = await this.searchService.search(user.id, query);

    return NodePageResponseDto.fromPage(page);
  }
}
