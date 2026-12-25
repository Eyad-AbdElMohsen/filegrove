import { IsDisplayText } from '../../../common/decorators/is-display-text.decorator.js';
import { EXTERNAL_ID_MAX_LENGTH } from '../constants/user-limits.constant.js';

/** The id of a user in the host app, which can be any visible text. */
export function IsUserId(): PropertyDecorator {
  return IsDisplayText(EXTERNAL_ID_MAX_LENGTH);
}
