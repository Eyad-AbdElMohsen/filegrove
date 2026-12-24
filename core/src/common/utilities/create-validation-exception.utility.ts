import { HttpStatus } from '@nestjs/common';
import type { ValidationError } from '@nestjs/common';
import { ErrorCode } from '../enums/error-code.enum.js';
import { AppException } from '../exceptions/app.exception.js';

export function createValidationException(
  errors: ValidationError[],
): AppException {
  return new AppException(
    HttpStatus.BAD_REQUEST,
    ErrorCode.ValidationFailed,
    'The request is not valid.',
    errors.flatMap((error) => collectMessages(error)),
  );
}

function collectMessages(error: ValidationError, parentPath = ''): string[] {
  const path = `${parentPath}${error.property}`;
  const messages = Object.values(error.constraints ?? {}).map(
    (message) => `${path}: ${message}`,
  );
  const childMessages = (error.children ?? []).flatMap((child) =>
    collectMessages(child, `${path}.`),
  );

  return [...messages, ...childMessages];
}
