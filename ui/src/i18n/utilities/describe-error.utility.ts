import { FilegroveError } from '@filegrove/sdk';
import type { FailureCode } from '@filegrove/sdk';
import type { ErrorMessageKey, Messages } from '../types/messages.type.js';

const MESSAGE_KEYS: Partial<Record<FailureCode, ErrorMessageKey>> = {
  NETWORK_FAILED: 'networkFailed',
  TIMEOUT: 'networkFailed',
  ROUTE_NOT_FOUND: 'routeNotFound',
  NOT_SIGNED_IN: 'notSignedIn',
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
  USER_NOT_FOUND: 'userNotFound',
  OWNER_ROLE_FIXED: 'ownerRoleFixed',
  SHARE_LINK_NOT_FOUND: 'shareLinkGone',
  WRONG_PASSWORD: 'wrongPassword',
  TOO_MANY_REQUESTS: 'tooManyAttempts',
  INVALID_VISITOR_TOKEN: 'visitEnded',
  DOWNLOAD_NOT_ALLOWED: 'downloadNotAllowed',
  INVITATION_PENDING: 'offerPending',
  INVITATION_NOT_FOUND: 'offerGone',
  ALREADY_OWNER: 'alreadyOwner',
  NOT_IN_TRASH: 'notInTrash',
  PARENT_IN_TRASH: 'parentInTrash',
  INHERITED_ROLE: 'inheritedRole',
  VALIDATION_FAILED: 'nameRefused',
  QUOTA_EXCEEDED: 'quotaExceeded',
  FILE_TOO_LARGE: 'fileTooLarge',
  FILE_TYPE_NOT_ALLOWED: 'fileTypeNotAllowed',
  FILE_CHANGED: 'fileChanged',
  CHANGED_MEANWHILE: 'changedMeanwhile',
  ZIP_FAILED: 'zipFailed',
  DOWNLOAD_NOT_FOUND: 'zipFailed',
  TOO_MANY_DOWNLOADS: 'tooManyDownloads',
  TOO_MANY_ITEMS: 'tooManyItems',
  PREVIEW_NOT_AVAILABLE: 'noPreview',
  REQUEST_ID_USED: 'uploadLost',
  UPLOAD_INCOMPLETE: 'uploadLost',
  UPLOAD_NOT_FOUND: 'uploadLost',
};

/** Finds the text a user sees for a failed request. */
export function describeError(error: Error, messages: Messages): string {
  const key =
    error instanceof FilegroveError ? MESSAGE_KEYS[error.code] : undefined;

  return messages[key ?? 'somethingFailed'];
}
