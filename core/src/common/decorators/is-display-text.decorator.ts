import { applyDecorators } from '@nestjs/common';
import { IsString, Length, Matches } from 'class-validator';
import type { ValidationOptions } from 'class-validator';

/** Visible text on one line that PostgreSQL stores without changing it. */
export function IsDisplayText(
  maxLength: number,
  options: ValidationOptions = {},
): PropertyDecorator {
  return applyDecorators(
    IsString(options),
    Length(1, maxLength, options),
    Matches(/^[^\p{Cc}\p{Cs}]*$/u, {
      ...options,
      message:
        '$property must not contain control characters or broken Unicode',
    }),
    Matches(/\S/, { ...options, message: '$property must not be blank' }),
  );
}
