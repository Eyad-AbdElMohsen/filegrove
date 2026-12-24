import { ErrorDto } from './error.dto.js';

/** Every error has this shape. */
export class ErrorResponseDto {
  error: ErrorDto;
}
