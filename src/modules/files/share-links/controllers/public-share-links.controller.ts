import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { ThrottlerGuard } from '@nestjs/throttler';
import { PageQueryDto } from '../../../../common/dtos/page-query.dto.js';
import { PublicAccess } from '../../../auth/decorators/public-access.decorator.js';
import { NodeParamsDto } from '../../data/dtos/node-params.dto.js';
import { FileUrlQueryDto } from '../../downloads/dtos/file-url-query.dto.js';
import { FileUrlResponseDto } from '../../downloads/dtos/file-url-response.dto.js';
import { PublicNodePageResponseDto } from '../../nodes/dtos/public-node-page-response.dto.js';
import { PublicNodeResponseDto } from '../../nodes/dtos/public-node-response.dto.js';
import { VisitorToken } from '../decorators/visitor-token.decorator.js';
import { OpenShareLinkDto } from '../dtos/open-share-link.dto.js';
import { VisitResponseDto } from '../dtos/visit-response.dto.js';
import { OpenShareLinkService } from '../services/open-share-link.service.js';
import { VisitorNodesService } from '../services/visitor-nodes.service.js';

/** For visitors without an account who have a share link. */
@Controller('public/share-links')
@PublicAccess()
export class PublicShareLinksController {
  constructor(
    private readonly openShareLinkService: OpenShareLinkService,
    private readonly visitorNodesService: VisitorNodesService,
  ) {}

  /** Checks the link and its password, and starts a visit of one hour. */
  @Post('open')
  @HttpCode(HttpStatus.OK)
  @UseGuards(ThrottlerGuard)
  async open(@Body() input: OpenShareLinkDto): Promise<VisitResponseDto> {
    const visit = await this.openShareLinkService.open(input);

    return VisitResponseDto.fromVisit(visit);
  }

  /** Needs the token of a visit. */
  @Get('nodes/:nodeId')
  @ApiBearerAuth()
  async getNode(
    @VisitorToken() visitorToken: string | undefined,
    @Param() { nodeId }: NodeParamsDto,
  ): Promise<PublicNodeResponseDto> {
    const node = await this.visitorNodesService.getNode(visitorToken, nodeId);

    return PublicNodeResponseDto.fromNode(node);
  }

  /**
   * Needs the token of a visit. When the link does not allow downloads, only
   * `inline` works.
   */
  @Get('nodes/:nodeId/download')
  @ApiBearerAuth()
  async getFileUrl(
    @VisitorToken() visitorToken: string | undefined,
    @Param() { nodeId }: NodeParamsDto,
    @Query() { disposition }: FileUrlQueryDto,
  ): Promise<FileUrlResponseDto> {
    const fileUrl = await this.visitorNodesService.getFileUrl(
      visitorToken,
      nodeId,
      disposition,
    );

    return FileUrlResponseDto.fromFileUrl(fileUrl);
  }

  /** Needs the token of a visit. */
  @Get('nodes/:nodeId/children')
  @ApiBearerAuth()
  async listChildren(
    @VisitorToken() visitorToken: string | undefined,
    @Param() { nodeId }: NodeParamsDto,
    @Query() query: PageQueryDto,
  ): Promise<PublicNodePageResponseDto> {
    const page = await this.visitorNodesService.listFolder(
      visitorToken,
      nodeId,
      query,
    );

    return PublicNodePageResponseDto.fromPage(page);
  }
}
