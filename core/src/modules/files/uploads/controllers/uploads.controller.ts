import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { PageQueryDto } from '../../../../common/dtos/page-query.dto.js';
import { CurrentUser } from '../../../auth/decorators/current-user.decorator.js';
import type { User } from '../../../users/entities/user.entity.js';
import { NodeResponseDto } from '../../nodes/dtos/node-response.dto.js';
import { OpenUploadPageResponseDto } from '../dtos/open-upload-page-response.dto.js';
import { SignPartsDto } from '../dtos/sign-parts.dto.js';
import { SignedPartListResponseDto } from '../dtos/signed-part-list-response.dto.js';
import { StartUploadDto } from '../dtos/start-upload.dto.js';
import { UploadParamsDto } from '../dtos/upload-params.dto.js';
import { UploadResponseDto } from '../dtos/upload-response.dto.js';
import { AbortUploadService } from '../services/abort-upload.service.js';
import { CompleteUploadService } from '../services/complete-upload.service.js';
import { OpenUploadsService } from '../services/open-uploads.service.js';
import { StartUploadService } from '../services/start-upload.service.js';
import { UploadPartsService } from '../services/upload-parts.service.js';

@Controller('uploads')
@ApiBearerAuth()
export class UploadsController {
  constructor(
    private readonly openUploadsService: OpenUploadsService,
    private readonly startUploadService: StartUploadService,
    private readonly uploadPartsService: UploadPartsService,
    private readonly completeUploadService: CompleteUploadService,
    private readonly abortUploadService: AbortUploadService,
  ) {}

  /** Starts an upload. The file goes straight to storage, in parts. */
  @Post()
  async start(
    @CurrentUser() user: User,
    @Body() input: StartUploadDto,
  ): Promise<UploadResponseDto> {
    const upload = await this.startUploadService.start(user.id, input);

    return UploadResponseDto.fromUpload(upload);
  }

  /** Lists your uploads that are not complete yet. The last to expire come first. */
  @Get()
  async list(
    @CurrentUser() user: User,
    @Query() query: PageQueryDto,
  ): Promise<OpenUploadPageResponseDto> {
    const page = await this.openUploadsService.list(user.id, query);

    return OpenUploadPageResponseDto.fromPage(page);
  }

  /** Makes new URLs, for more parts or in place of expired ones. */
  @Post(':uploadId/parts')
  @HttpCode(HttpStatus.OK)
  async signParts(
    @CurrentUser() user: User,
    @Param() { uploadId }: UploadParamsDto,
    @Body() { partNumbers }: SignPartsDto,
  ): Promise<SignedPartListResponseDto> {
    const parts = await this.uploadPartsService.sign(
      user.id,
      uploadId,
      partNumbers,
    );

    return SignedPartListResponseDto.fromParts(parts);
  }

  /** Adds the file to its folder, once every part is sent. Safe to repeat. */
  @Post(':uploadId/complete')
  @HttpCode(HttpStatus.OK)
  async complete(
    @CurrentUser() user: User,
    @Param() { uploadId }: UploadParamsDto,
  ): Promise<NodeResponseDto> {
    const file = await this.completeUploadService.complete(user.id, uploadId);

    return NodeResponseDto.fromNode(file);
  }

  /** Cancels an upload and frees its space. */
  @Delete(':uploadId')
  @HttpCode(HttpStatus.NO_CONTENT)
  abort(
    @CurrentUser() user: User,
    @Param() { uploadId }: UploadParamsDto,
  ): Promise<void> {
    return this.abortUploadService.abort(user.id, uploadId);
  }
}
