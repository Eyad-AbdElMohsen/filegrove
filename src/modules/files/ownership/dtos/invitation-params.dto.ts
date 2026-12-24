import { IsId } from '../../../../common/decorators/is-id.decorator.js';

export class InvitationParamsDto {
  @IsId()
  invitationId: string;
}
