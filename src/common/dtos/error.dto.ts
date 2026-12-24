import { ErrorCode } from '../enums/error-code.enum.js';

export class ErrorDto {
  /** Stays the same between releases, so clients can act on it. */
  code: ErrorCode;

  /** For developers. */
  message: string;

  /** Fields that are not valid, or ids, depending on the code. */
  details?: string[];
}
