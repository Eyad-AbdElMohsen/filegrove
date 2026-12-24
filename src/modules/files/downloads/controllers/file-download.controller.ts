import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { CurrentUser } from '../../../auth/decorators/current-user.decorator.js';
import type { User } from '../../../users/entities/user.entity.js';
import { NodeParamsDto } from '../../data/dtos/node-params.dto.js';
import { FileUrlQueryDto } from '../dtos/file-url-query.dto.js';
import { FileUrlResponseDto } from '../dtos/file-url-response.dto.js';
import { DownloadFileService } from '../services/download-file.service.js';

@Controller('nodes/:nodeId/download')
@ApiBearerAuth()
export class FileDownloadController {
  constructor(private readonly downloadFileService: DownloadFileService) {}

  /** Returns a URL that downloads or shows one file straight from storage. */
  @Get()
  async getUrl(
    @CurrentUser() user: User,
    @Param() { nodeId }: NodeParamsDto,
    @Query() { disposition }: FileUrlQueryDto,
  ): Promise<FileUrlResponseDto> {
    const fileUrl = await this.downloadFileService.getUrl(
      user.id,
      nodeId,
      disposition,
    );

    return FileUrlResponseDto.fromFileUrl(fileUrl);
  }
}
