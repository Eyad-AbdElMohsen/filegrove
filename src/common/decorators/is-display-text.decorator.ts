import { applyDecorators } from '@nestjs/common';
import { IsString, Length, Matches } from 'class-validator';

/** Visible text on one line that PostgreSQL stores without changing it. */
export function IsDisplayText(maxLength: number): PropertyDecorator {
  return applyDecorators(
    IsString(),
    Length(1, maxLength),
    Matches(/^[^\p{Cc}\p{Cs}]*$/u, {
      message:
        '$property must not contain control characters or broken Unicode',
    }),
    Matches(/\S/, { message: '$property must not be blank' }),
  );
}
