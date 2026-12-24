import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { CurrentUser } from '../../../auth/decorators/current-user.decorator.js';
import type { User } from '../../../users/entities/user.entity.js';
import { NodeResponseDto } from '../../nodes/dtos/node-response.dto.js';
import { InvitationPageResponseDto } from '../dtos/invitation-page-response.dto.js';
import { InvitationParamsDto } from '../dtos/invitation-params.dto.js';
import { InvitationResponseDto } from '../dtos/invitation-response.dto.js';
import { InvitationsQueryDto } from '../dtos/invitations-query.dto.js';
import { SendInvitationDto } from '../dtos/send-invitation.dto.js';
import { AcceptInvitationService } from '../services/accept-invitation.service.js';
import { EndInvitationService } from '../services/end-invitation.service.js';
import { ListInvitationsService } from '../services/list-invitations.service.js';
import { SendInvitationService } from '../services/send-invitation.service.js';

@Controller('ownership-invitations')
@ApiBearerAuth()
export class OwnershipInvitationsController {
  constructor(
    private readonly sendInvitationService: SendInvitationService,
    private readonly listInvitationsService: ListInvitationsService,
    private readonly acceptInvitationService: AcceptInvitationService,
    private readonly endInvitationService: EndInvitationService,
  ) {}

  /** Lists open invitations, newest first. */
  @Get()
  async list(
    @CurrentUser() user: User,
    @Query() query: InvitationsQueryDto,
  ): Promise<InvitationPageResponseDto> {
    const page = await this.listInvitationsService.list(user.id, query);

    return InvitationPageResponseDto.fromPage(page);
  }

  /** Offers an item to another user, who becomes an editor right away. */
  @Post()
  async send(
    @CurrentUser() user: User,
    @Body() input: SendInvitationDto,
  ): Promise<InvitationResponseDto> {
    const details = await this.sendInvitationService.send(user, input);

    return InvitationResponseDto.fromDetails(details);
  }

  /** Makes you the owner. The item moves to your drive if it is not there. */
  @Post(':invitationId/accept')
  @HttpCode(HttpStatus.OK)
  async accept(
    @CurrentUser() user: User,
    @Param() { invitationId }: InvitationParamsDto,
  ): Promise<NodeResponseDto> {
    const node = await this.acceptInvitationService.accept(
      user.id,
      invitationId,
    );

    return NodeResponseDto.fromNode(node);
  }

  /** For the recipient. */
  @Post(':invitationId/decline')
  @HttpCode(HttpStatus.NO_CONTENT)
  async decline(
    @CurrentUser() user: User,
    @Param() { invitationId }: InvitationParamsDto,
  ): Promise<void> {
    await this.endInvitationService.decline(user.id, invitationId);
  }

  /** For the sender. */
  @Post(':invitationId/cancel')
  @HttpCode(HttpStatus.NO_CONTENT)
  async cancel(
    @CurrentUser() user: User,
    @Param() { invitationId }: InvitationParamsDto,
  ): Promise<void> {
    await this.endInvitationService.cancel(user.id, invitationId);
  }
}
