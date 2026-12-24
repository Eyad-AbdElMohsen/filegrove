import { IsId } from '../../../../common/decorators/is-id.decorator.js';
import { UserParamsDto } from '../../../users/dtos/user-params.dto.js';

/** `externalId` is the user who should become the owner. */
export class SendInvitationDto extends UserParamsDto {
  @IsId()
  nodeId: string;
}
