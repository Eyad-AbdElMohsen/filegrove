import { Body, Controller, Get, Param, Put } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { CurrentUser } from '../../../auth/decorators/current-user.decorator.js';
import type { User } from '../../../users/entities/user.entity.js';
import { NodeParamsDto } from '../../data/dtos/node-params.dto.js';
import { LinkAccessResponseDto } from '../dtos/link-access-response.dto.js';
import { SetLinkAccessDto } from '../dtos/set-link-access.dto.js';
import { SetLinkAccessService } from '../services/set-link-access.service.js';

@Controller('nodes/:nodeId/link-access')
@ApiBearerAuth()
export class LinkAccessController {
  constructor(private readonly setLinkAccessService: SetLinkAccessService) {}

  /** Tells what anyone with the link may do. */
  @Get()
  async find(
    @CurrentUser() user: User,
    @Param() { nodeId }: NodeParamsDto,
  ): Promise<LinkAccessResponseDto> {
    const linkAccess = await this.setLinkAccessService.find(user.id, nodeId);

    return LinkAccessResponseDto.fromLinkAccess(linkAccess);
  }

  /** Turns the link on or off for the item and everything inside it. */
  @Put()
  async set(
    @CurrentUser() user: User,
    @Param() { nodeId }: NodeParamsDto,
    @Body() { role }: SetLinkAccessDto,
  ): Promise<LinkAccessResponseDto> {
    const linkAccess = await this.setLinkAccessService.set(
      user.id,
      nodeId,
      role,
    );

    return LinkAccessResponseDto.fromLinkAccess(linkAccess);
  }
}
