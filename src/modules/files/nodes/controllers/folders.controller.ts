import { Body, Controller, Post } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { CurrentUser } from '../../../auth/decorators/current-user.decorator.js';
import type { User } from '../../../users/entities/user.entity.js';
import { CreateFolderDto } from '../dtos/create-folder.dto.js';
import { NodeResponseDto } from '../dtos/node-response.dto.js';
import { CreateFolderService } from '../services/create-folder.service.js';

@Controller('folders')
@ApiBearerAuth()
export class FoldersController {
  constructor(private readonly createFolderService: CreateFolderService) {}

  /** Creates a folder. A taken name becomes `name (1)`. */
  @Post()
  async create(
    @CurrentUser() user: User,
    @Body() input: CreateFolderDto,
  ): Promise<NodeResponseDto> {
    const folder = await this.createFolderService.create(user.id, input);

    return NodeResponseDto.fromNode(folder);
  }
}
