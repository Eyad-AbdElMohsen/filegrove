import type { PublicError } from './public-error.type.js';

export interface ErrorResponse {
  error: PublicError & { details?: string[] };
}
