import { IsId } from '../../../../common/decorators/is-id.decorator.js';
import { IsUserId } from '../../../users/decorators/is-user-id.decorator.js';

export class SendInvitationDto {
  @IsId()
  nodeId: string;

  /** The user who should become the owner. */
  @IsUserId()
  toUserId: string;
}
