import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  Post,
} from '@nestjs/common';
import { ApiKeyAccess } from '../../../auth/decorators/api-key-access.decorator.js';
import { UserParamsDto } from '../../../users/dtos/user-params.dto.js';
import { TransferDriveDto } from '../dtos/transfer-drive.dto.js';
import { TransferDriveService } from '../services/transfer-drive.service.js';

/** Called by the host app's backend, such as when a user leaves. */
@Controller('users/:externalId/transfer')
@ApiKeyAccess()
export class DriveTransferController {
  constructor(private readonly transferDriveService: TransferDriveService) {}

  /** Gives everything the user owns to another user, without an invitation. */
  @Post()
  @HttpCode(HttpStatus.NO_CONTENT)
  async transfer(
    @Param() { externalId }: UserParamsDto,
    @Body() { toExternalId }: TransferDriveDto,
  ): Promise<void> {
    await this.transferDriveService.transfer(externalId, toExternalId);
  }
}
