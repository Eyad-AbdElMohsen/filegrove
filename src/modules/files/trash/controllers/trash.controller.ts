import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { CurrentUser } from '../../../auth/decorators/current-user.decorator.js';
import type { User } from '../../../users/entities/user.entity.js';
import { NodeListResponseDto } from '../../nodes/dtos/node-list-response.dto.js';
import { NodeIdsDto } from '../dtos/node-ids.dto.js';
import { RemovalPreviewResponseDto } from '../dtos/removal-preview-response.dto.js';
import { DeleteNodesService } from '../services/delete-nodes.service.js';
import { RemoveNodesService } from '../services/remove-nodes.service.js';
import { RestoreNodesService } from '../services/restore-nodes.service.js';
import { TrashNodesService } from '../services/trash-nodes.service.js';

/** Each action applies to all the items or to none of them. */
@Controller('nodes')
@ApiBearerAuth()
export class TrashController {
  constructor(
    private readonly trashNodesService: TrashNodesService,
    private readonly restoreNodesService: RestoreNodesService,
    private readonly deleteNodesService: DeleteNodesService,
    private readonly removeNodesService: RemoveNodesService,
  ) {}

  /** Moves your own items to trash. They are deleted after 30 days. */
  @Post('trash')
  @HttpCode(HttpStatus.OK)
  async trash(
    @CurrentUser() user: User,
    @Body() { nodeIds }: NodeIdsDto,
  ): Promise<NodeListResponseDto> {
    const nodes = await this.trashNodesService.trash(user.id, nodeIds);

    return NodeListResponseDto.fromNodes(nodes);
  }

  /** Restores items. A name that is taken by now becomes `name (1)`. */
  @Post('restore')
  @HttpCode(HttpStatus.OK)
  async restore(
    @CurrentUser() user: User,
    @Body() { nodeIds }: NodeIdsDto,
  ): Promise<NodeListResponseDto> {
    const nodes = await this.restoreNodesService.restore(user.id, nodeIds);

    return NodeListResponseDto.fromNodes(nodes);
  }

  /** Deletes items in trash for good. This cannot be undone. */
  @Post('delete')
  @HttpCode(HttpStatus.NO_CONTENT)
  delete(
    @CurrentUser() user: User,
    @Body() { nodeIds }: NodeIdsDto,
  ): Promise<void> {
    return this.deleteNodesService.delete(user.id, nodeIds);
  }

  /** Counts what a removal would affect. */
  @Post('remove/preview')
  @HttpCode(HttpStatus.OK)
  async previewRemoval(
    @CurrentUser() user: User,
    @Body() { nodeIds }: NodeIdsDto,
  ): Promise<RemovalPreviewResponseDto> {
    const preview = await this.removeNodesService.preview(user.id, nodeIds);

    return RemovalPreviewResponseDto.fromPreview(preview);
  }

  /** Sends items that others own back from your drive to theirs. */
  @Post('remove')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(
    @CurrentUser() user: User,
    @Body() { nodeIds }: NodeIdsDto,
  ): Promise<void> {
    return this.removeNodesService.remove(user.id, nodeIds);
  }
}
