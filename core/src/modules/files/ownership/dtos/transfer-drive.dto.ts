import { IsDisplayText } from '../../../../common/decorators/is-display-text.decorator.js';
import { EXTERNAL_ID_MAX_LENGTH } from '../../../users/constants/user-limits.constant.js';

export class TransferDriveDto {
  /** The user who takes over everything. */
  @IsDisplayText(EXTERNAL_ID_MAX_LENGTH)
  toExternalId: string;
}
