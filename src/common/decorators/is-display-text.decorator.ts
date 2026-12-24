import { applyDecorators } from '@nestjs/common';
import { IsString, Length, Matches } from 'class-validator';

/** Visible text on one line. PostgreSQL also rejects the null character. */
export function IsDisplayText(maxLength: number): PropertyDecorator {
  return applyDecorators(
    IsString(),
    Length(1, maxLength),
    Matches(/^[^\p{Cc}]*$/u, {
      message: '$property must not contain control characters',
    }),
    Matches(/\S/, { message: '$property must not be blank' }),
  );
}
