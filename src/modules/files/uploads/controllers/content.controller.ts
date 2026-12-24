import { Body, Controller, Param, Post } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { CurrentUser } from '../../../auth/decorators/current-user.decorator.js';
import type { User } from '../../../users/entities/user.entity.js';
import { NodeParamsDto } from '../../data/dtos/node-params.dto.js';
import { ReplaceContentDto } from '../dtos/replace-content.dto.js';
import { UploadResponseDto } from '../dtos/upload-response.dto.js';
import { ReplaceContentService } from '../services/replace-content.service.js';

@Controller('nodes/:nodeId/content')
@ApiBearerAuth()
export class ContentController {
  constructor(private readonly replaceContentService: ReplaceContentService) {}

  /**
   * Starts an upload that replaces the content of a file. Send the parts and
   * complete it like any other upload.
   */
  @Post()
  async replace(
    @CurrentUser() user: User,
    @Param() { nodeId }: NodeParamsDto,
    @Body() input: ReplaceContentDto,
  ): Promise<UploadResponseDto> {
    const upload = await this.replaceContentService.start(
      user.id,
      nodeId,
      input,
    );

    return UploadResponseDto.fromUpload(upload);
  }
}
