import { IsDisplayText } from '../../../common/decorators/is-display-text.decorator.js';
import { EXTERNAL_ID_MAX_LENGTH } from '../constants/user-limits.constant.js';

export class UserParamsDto {
  @IsDisplayText(EXTERNAL_ID_MAX_LENGTH)
  externalId: string;
}
