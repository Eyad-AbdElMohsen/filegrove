import { IsUserId } from '../../../users/decorators/is-user-id.decorator.js';

export class TransferDriveDto {
  /** The user who takes over everything. */
  @IsUserId()
  toUserId: string;
}
