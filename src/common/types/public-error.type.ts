import type { ErrorCode } from '../enums/error-code.enum.js';

export interface PublicError {
  code: ErrorCode;
  message: string;
}
