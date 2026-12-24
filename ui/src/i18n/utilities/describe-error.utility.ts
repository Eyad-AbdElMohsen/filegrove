import { FilegroveApiError } from '../../api/errors/filegrove-api.error.js';
import type { FailureCode } from '../../api/types/api-client.type.js';
import type { ErrorMessageKey, Messages } from '../types/messages.type.js';

const MESSAGE_KEYS: Partial<Record<FailureCode, ErrorMessageKey>> = {
  NETWORK_FAILED: 'networkFailed',
  NODE_NOT_FOUND: 'notFound',
  TOKEN_FAILED: 'tokenFailed',
  INVALID_USER_TOKEN: 'tokenFailed',
  USER_SUSPENDED: 'userSuspended',
  INSUFFICIENT_ROLE: 'insufficientRole',
  MOVE_INTO_ITSELF: 'movedIntoItself',
  DIFFERENT_DRIVES: 'differentDrives',
  DIFFERENT_FOLDERS: 'differentFolders',
  TOO_DEEP: 'tooDeep',
  IN_TRASH: 'inTrash',
};

/** Finds the text a user sees for a failed request. */
export function describeError(error: Error, messages: Messages): string {
  const key =
    error instanceof FilegroveApiError ? MESSAGE_KEYS[error.code] : undefined;

  return messages[key ?? 'somethingFailed'];
}
