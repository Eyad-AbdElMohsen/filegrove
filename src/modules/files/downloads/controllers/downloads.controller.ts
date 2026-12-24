import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
} from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { CurrentUser } from '../../../auth/decorators/current-user.decorator.js';
import type { User } from '../../../users/entities/user.entity.js';
import { CreateDownloadDto } from '../dtos/create-download.dto.js';
import { DownloadParamsDto } from '../dtos/download-params.dto.js';
import { DownloadResponseDto } from '../dtos/download-response.dto.js';
import { CreateDownloadService } from '../services/create-download.service.js';
import { FindDownloadService } from '../services/find-download.service.js';

/** Folders, or several items at once, as one zip. */
@Controller('downloads')
@ApiBearerAuth()
export class DownloadsController {
  constructor(
    private readonly createDownloadService: CreateDownloadService,
    private readonly findDownloadService: FindDownloadService,
  ) {}

  /** Starts a zip in the background. Ask for it until its status changes. */
  @Post()
  @HttpCode(HttpStatus.ACCEPTED)
  async create(
    @CurrentUser() user: User,
    @Body() { nodeIds }: CreateDownloadDto,
  ): Promise<DownloadResponseDto> {
    const download = await this.createDownloadService.create(user.id, nodeIds);

    return DownloadResponseDto.fromDetails({ download, url: null });
  }

  @Get(':downloadId')
  async find(
    @CurrentUser() user: User,
    @Param() { downloadId }: DownloadParamsDto,
  ): Promise<DownloadResponseDto> {
    const details = await this.findDownloadService.find(user.id, downloadId);

    return DownloadResponseDto.fromDetails(details);
  }
}
