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
  InvalidCursor = 'INVALID_CURSOR',
  NodeNotFound = 'NODE_NOT_FOUND',
  NotAFolder = 'NOT_A_FOLDER',
  TooDeep = 'TOO_DEEP',
  MoveIntoItself = 'MOVE_INTO_ITSELF',
  InternalError = 'INTERNAL_ERROR',
}
