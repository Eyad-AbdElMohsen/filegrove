import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Put,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { PageQueryDto } from '../../../../common/dtos/page-query.dto.js';
import { NodeParamsDto } from '../../data/dtos/node-params.dto.js';
import { CurrentUser } from '../../../auth/decorators/current-user.decorator.js';
import type { User } from '../../../users/entities/user.entity.js';
import { AccessResponseDto } from '../dtos/access-response.dto.js';
import { GrantParamsDto } from '../dtos/grant-params.dto.js';
import { MemberPageResponseDto } from '../dtos/member-page-response.dto.js';
import { SetGrantDto } from '../dtos/set-grant.dto.js';
import { GrantsService } from '../services/grants.service.js';
import { ListMembersService } from '../services/list-members.service.js';

@Controller('nodes/:nodeId/grants')
@ApiBearerAuth()
export class GrantsController {
  constructor(
    private readonly grantsService: GrantsService,
    private readonly listMembersService: ListMembersService,
  ) {}

  /** Lists everyone with access, including access from folders above. */
  @Get()
  async list(
    @CurrentUser() user: User,
    @Param() { nodeId }: NodeParamsDto,
    @Query() query: PageQueryDto,
  ): Promise<MemberPageResponseDto> {
    const page = await this.listMembersService.list(user.id, nodeId, query);

    return MemberPageResponseDto.fromPage(page);
  }

  /** Shares the item with a user, or changes their role. */
  @Put(':externalId')
  async set(
    @CurrentUser() user: User,
    @Param() params: GrantParamsDto,
    @Body() { role }: SetGrantDto,
  ): Promise<AccessResponseDto> {
    const access = await this.grantsService.set(user, params, role);

    return AccessResponseDto.fromAccess(access);
  }

  /** Removes a direct role. Access from a folder above can remain. */
  @Delete(':externalId')
  async remove(
    @CurrentUser() user: User,
    @Param() params: GrantParamsDto,
  ): Promise<AccessResponseDto> {
    const access = await this.grantsService.remove(user, params);

    return AccessResponseDto.fromAccess(access);
  }
}
