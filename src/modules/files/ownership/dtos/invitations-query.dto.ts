import { IsEnum } from 'class-validator';
import { PageQueryDto } from '../../../../common/dtos/page-query.dto.js';
import { InvitationDirection } from '../enums/invitation-direction.enum.js';

export class InvitationsQueryDto extends PageQueryDto {
  @IsEnum(InvitationDirection)
  direction: InvitationDirection = InvitationDirection.Received;
}
