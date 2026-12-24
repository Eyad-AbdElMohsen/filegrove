import { Controller, Get, Param, Query } from '@nestjs/common';
import { PageQueryDto } from '../../../../common/dtos/page-query.dto.js';
import { PublicAccess } from '../../../auth/decorators/public-access.decorator.js';
import { NodeParamsDto } from '../../data/dtos/node-params.dto.js';
import { FileUrlQueryDto } from '../../downloads/dtos/file-url-query.dto.js';
import { FileUrlResponseDto } from '../../downloads/dtos/file-url-response.dto.js';
import { PublicNodePageResponseDto } from '../../nodes/dtos/public-node-page-response.dto.js';
import { PublicNodeResponseDto } from '../../nodes/dtos/public-node-response.dto.js';
import { PublicNodesService } from '../services/public-nodes.service.js';

/** For visitors without an account. Works only on items with link access. */
@Controller('public/nodes/:nodeId')
@PublicAccess()
export class PublicNodesController {
  constructor(private readonly publicNodesService: PublicNodesService) {}

  @Get()
  async getNode(
    @Param() { nodeId }: NodeParamsDto,
  ): Promise<PublicNodeResponseDto> {
    const node = await this.publicNodesService.getNode(nodeId);

    return PublicNodeResponseDto.fromNode(node);
  }

  /** Returns a URL that downloads or shows one file straight from storage. */
  @Get('download')
  async getFileUrl(
    @Param() { nodeId }: NodeParamsDto,
    @Query() { disposition }: FileUrlQueryDto,
  ): Promise<FileUrlResponseDto> {
    const fileUrl = await this.publicNodesService.getFileUrl(
      nodeId,
      disposition,
    );

    return FileUrlResponseDto.fromFileUrl(fileUrl);
  }

  @Get('children')
  async listChildren(
    @Param() { nodeId }: NodeParamsDto,
    @Query() query: PageQueryDto,
  ): Promise<PublicNodePageResponseDto> {
    const page = await this.publicNodesService.listFolder(nodeId, query);

    return PublicNodePageResponseDto.fromPage(page);
  }
}
