import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { PageQueryDto } from '../../../../common/dtos/page-query.dto.js';
import { CurrentUser } from '../../../auth/decorators/current-user.decorator.js';
import type { User } from '../../../users/entities/user.entity.js';
import { GroupNodesDto } from '../dtos/group-nodes.dto.js';
import { LookupNodesDto } from '../dtos/lookup-nodes.dto.js';
import { MoveNodesDto } from '../dtos/move-nodes.dto.js';
import { NodeDetailsResponseDto } from '../dtos/node-details-response.dto.js';
import { NodeListResponseDto } from '../dtos/node-list-response.dto.js';
import { NodePageResponseDto } from '../dtos/node-page-response.dto.js';
import { NodeViewListResponseDto } from '../dtos/node-view-list-response.dto.js';
import { NodeParamsDto } from '../../data/dtos/node-params.dto.js';
import { NodeResponseDto } from '../dtos/node-response.dto.js';
import { RenameNodeDto } from '../dtos/rename-node.dto.js';
import { SectionQueryDto } from '../dtos/section-query.dto.js';
import { BrowseNodesService } from '../services/browse-nodes.service.js';
import { GroupNodesService } from '../services/group-nodes.service.js';
import { ListSectionService } from '../services/list-section.service.js';
import { MoveNodesService } from '../services/move-nodes.service.js';
import { RenameNodeService } from '../services/rename-node.service.js';

@Controller('nodes')
@ApiBearerAuth()
export class NodesController {
  constructor(
    private readonly browseNodesService: BrowseNodesService,
    private readonly listSectionService: ListSectionService,
    private readonly renameNodeService: RenameNodeService,
    private readonly moveNodesService: MoveNodesService,
    private readonly groupNodesService: GroupNodesService,
  ) {}

  /** Lists a section: my files with folders first, the others newest first. */
  @Get()
  async listSection(
    @CurrentUser() user: User,
    @Query() query: SectionQueryDto,
  ): Promise<NodePageResponseDto> {
    const page = await this.listSectionService.list(user.id, query);

    return NodePageResponseDto.fromPage(page);
  }

  /** Returns an item with the folders above it. */
  @Get(':nodeId')
  async getNode(
    @CurrentUser() user: User,
    @Param() { nodeId }: NodeParamsDto,
  ): Promise<NodeDetailsResponseDto> {
    const details = await this.browseNodesService.getNode(user.id, nodeId);

    return NodeDetailsResponseDto.fromDetails(details);
  }

  /** Lists what is directly inside a folder. */
  @Get(':nodeId/children')
  async listChildren(
    @CurrentUser() user: User,
    @Param() { nodeId }: NodeParamsDto,
    @Query() query: PageQueryDto,
  ): Promise<NodePageResponseDto> {
    const page = await this.browseNodesService.listFolder(
      user.id,
      nodeId,
      query,
    );

    return NodePageResponseDto.fromPage(page);
  }

  /** Returns up to 100 items by id. Leaves out what you may not see. */
  @Post('lookup')
  @HttpCode(HttpStatus.OK)
  async lookUp(
    @CurrentUser() user: User,
    @Body() { nodeIds }: LookupNodesDto,
  ): Promise<NodeViewListResponseDto> {
    const views = await this.browseNodesService.findNodes(user.id, nodeIds);

    return NodeViewListResponseDto.fromViews(views);
  }

  /** Renames a file or folder. A taken name becomes `name (1)`. */
  @Patch(':nodeId')
  async rename(
    @CurrentUser() user: User,
    @Param() { nodeId }: NodeParamsDto,
    @Body() { name }: RenameNodeDto,
  ): Promise<NodeResponseDto> {
    const node = await this.renameNodeService.rename(user.id, nodeId, name);

    return NodeResponseDto.fromNode(node);
  }

  /** Puts items from one folder into a new folder in the same place. */
  @Post('group')
  async group(
    @CurrentUser() user: User,
    @Body() input: GroupNodesDto,
  ): Promise<NodeResponseDto> {
    const folder = await this.groupNodesService.group(user.id, input);

    return NodeResponseDto.fromNode(folder);
  }

  /** Moves all the items or none of them. */
  @Post('move')
  @HttpCode(HttpStatus.OK)
  async move(
    @CurrentUser() user: User,
    @Body() input: MoveNodesDto,
  ): Promise<NodeListResponseDto> {
    const nodes = await this.moveNodesService.move(user.id, input);

    return NodeListResponseDto.fromNodes(nodes);
  }
}
