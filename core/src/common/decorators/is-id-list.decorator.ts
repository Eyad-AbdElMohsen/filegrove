import { applyDecorators } from '@nestjs/common';
import { Transform } from 'class-transformer';
import type { TransformFnParams } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayNotEmpty,
  ArrayUnique,
  IsUUID,
} from 'class-validator';

/** A list of different Filegrove ids, in lowercase like `IsId`. */
export function IsIdList(maxSize: number): PropertyDecorator {
  return applyDecorators(
    Transform(({ value }: TransformFnParams) => toLowerCaseList(value)),
    ArrayNotEmpty(),
    ArrayMaxSize(maxSize),
    ArrayUnique(),
    IsUUID(undefined, { each: true }),
  );
}

function toLowerCaseList(value: unknown): unknown {
  if (!Array.isArray(value)) {
    return value;
  }

  return value.map((item: unknown) =>
    typeof item === 'string' ? item.toLowerCase() : item,
  );
}
