import {
  Body,
  Controller,
  Delete,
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
import { NodeParamsDto } from '../../data/dtos/node-params.dto.js';
import { CreateShareLinkDto } from '../dtos/create-share-link.dto.js';
import { ShareLinkPageResponseDto } from '../dtos/share-link-page-response.dto.js';
import { ShareLinkParamsDto } from '../dtos/share-link-params.dto.js';
import { ShareLinkResponseDto } from '../dtos/share-link-response.dto.js';
import { UpdateShareLinkDto } from '../dtos/update-share-link.dto.js';
import { ListShareLinksService } from '../services/list-share-links.service.js';
import { ManageShareLinksService } from '../services/manage-share-links.service.js';

@Controller()
@ApiBearerAuth()
export class ShareLinksController {
  constructor(
    private readonly listShareLinksService: ListShareLinksService,
    private readonly manageShareLinksService: ManageShareLinksService,
  ) {}

  /** Lists the share links of an item, newest first. */
  @Get('nodes/:nodeId/share-links')
  async list(
    @CurrentUser() user: User,
    @Param() { nodeId }: NodeParamsDto,
    @Query() query: PageQueryDto,
  ): Promise<ShareLinkPageResponseDto> {
    const page = await this.listShareLinksService.list(user.id, nodeId, query);

    return ShareLinkPageResponseDto.fromPage(page);
  }

  /** Creates a view-only link that works without an account. */
  @Post('nodes/:nodeId/share-links')
  async create(
    @CurrentUser() user: User,
    @Param() { nodeId }: NodeParamsDto,
    @Body() input: CreateShareLinkDto,
  ): Promise<ShareLinkResponseDto> {
    const details = await this.manageShareLinksService.create(
      user.id,
      nodeId,
      input,
    );

    return ShareLinkResponseDto.fromDetails(details);
  }

  /** A new password or expiry makes current visitors open the link again. */
  @Patch('share-links/:shareLinkId')
  async update(
    @CurrentUser() user: User,
    @Param() { shareLinkId }: ShareLinkParamsDto,
    @Body() input: UpdateShareLinkDto,
  ): Promise<ShareLinkResponseDto> {
    const details = await this.manageShareLinksService.update(
      user.id,
      shareLinkId,
      input,
    );

    return ShareLinkResponseDto.fromDetails(details);
  }

  @Delete('share-links/:shareLinkId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async delete(
    @CurrentUser() user: User,
    @Param() { shareLinkId }: ShareLinkParamsDto,
  ): Promise<void> {
    await this.manageShareLinksService.delete(user.id, shareLinkId);
  }
}
