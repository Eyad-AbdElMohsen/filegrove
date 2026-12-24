import { FilegroveApiError } from '../../api/errors/filegrove-api.error.js';
import type { Messages } from '../types/messages.type.js';

/** Finds the text a user sees for a failed request. */
export function describeError(error: Error, messages: Messages): string {
  if (!(error instanceof FilegroveApiError)) {
    return messages.somethingFailed;
  }

  switch (error.code) {
    case 'NETWORK_FAILED':
      return messages.networkFailed;

    case 'NODE_NOT_FOUND':
      return messages.notFound;

    case 'TOKEN_FAILED':
    case 'INVALID_USER_TOKEN':
      return messages.tokenFailed;

    case 'USER_SUSPENDED':
      return messages.userSuspended;

    default:
      return messages.somethingFailed;
  }
}
