import {
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  Put,
} from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { CurrentUser } from '../../../auth/decorators/current-user.decorator.js';
import type { User } from '../../../users/entities/user.entity.js';
import { NodeParamsDto } from '../../data/dtos/node-params.dto.js';
import { StarsService } from '../services/stars.service.js';

@Controller('nodes/:nodeId/star')
@ApiBearerAuth()
export class StarsController {
  constructor(private readonly starsService: StarsService) {}

  /** Adds the item to your starred section. Nobody else sees it. */
  @Put()
  @HttpCode(HttpStatus.NO_CONTENT)
  async add(
    @CurrentUser() user: User,
    @Param() { nodeId }: NodeParamsDto,
  ): Promise<void> {
    await this.starsService.add(user.id, nodeId);
  }

  @Delete()
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(
    @CurrentUser() user: User,
    @Param() { nodeId }: NodeParamsDto,
  ): Promise<void> {
    await this.starsService.remove(user.id, nodeId);
  }
}
