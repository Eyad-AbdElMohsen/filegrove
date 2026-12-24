import { Controller, Get, Query } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { CurrentUser } from '../../../auth/decorators/current-user.decorator.js';
import type { User } from '../../../users/entities/user.entity.js';
import { StorageUsageResponseDto } from '../dtos/storage-usage-response.dto.js';
import { StoredFilePageResponseDto } from '../dtos/stored-file-page-response.dto.js';
import { StoredFilesQueryDto } from '../dtos/stored-files-query.dto.js';
import { StoredFilesService } from '../services/stored-files.service.js';

@Controller('storage')
@ApiBearerAuth()
export class StorageController {
  constructor(private readonly storedFilesService: StoredFilesService) {}

  /** Returns how much storage you use and how much is left. */
  @Get('usage')
  async getUsage(@CurrentUser() user: User): Promise<StorageUsageResponseDto> {
    const usage = await this.storedFilesService.getUsage(user.id);

    return StorageUsageResponseDto.fromUsage(usage);
  }

  /** Lists every file you own by size, also in trash and shared folders. */
  @Get('files')
  async listFiles(
    @CurrentUser() user: User,
    @Query() query: StoredFilesQueryDto,
  ): Promise<StoredFilePageResponseDto> {
    const page = await this.storedFilesService.listFiles(user.id, query);

    return StoredFilePageResponseDto.fromPage(page);
  }
}
