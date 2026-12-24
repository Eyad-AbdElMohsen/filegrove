/** Clients depend on these values. Never rename a released code. */
export enum ErrorCode {
  BadRequest = 'BAD_REQUEST',
  ValidationFailed = 'VALIDATION_FAILED',
  PayloadTooLarge = 'PAYLOAD_TOO_LARGE',
  NotFound = 'NOT_FOUND',
  ServiceUnavailable = 'SERVICE_UNAVAILABLE',
  InvalidApiKey = 'INVALID_API_KEY',
  InvalidUserToken = 'INVALID_USER_TOKEN',
  UserNotFound = 'USER_NOT_FOUND',
  UserSuspended = 'USER_SUSPENDED',
  InternalError = 'INTERNAL_ERROR',
}
