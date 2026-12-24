import { applyDecorators } from '@nestjs/common';
import { Transform } from 'class-transformer';
import type { TransformFnParams } from 'class-transformer';
import { IsUUID } from 'class-validator';

/** A Filegrove id. PostgreSQL returns ids in lowercase, so input matches it. */
export function IsId(): PropertyDecorator {
  return applyDecorators(
    Transform(({ value }: TransformFnParams) => toLowerCase(value)),
    IsUUID(),
  );
}

function toLowerCase(value: unknown): unknown {
  return typeof value === 'string' ? value.toLowerCase() : value;
}
