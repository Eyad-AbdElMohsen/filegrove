import { applyDecorators } from '@nestjs/common';
import { Matches } from 'class-validator';
import { IsDisplayText } from '../../../../common/decorators/is-display-text.decorator.js';
import { NODE_NAME_MAX_LENGTH } from '../../data/constants/node-limits.constant.js';

/** Names become paths in zip downloads, so path syntax is not allowed. */
export function IsNodeName(): PropertyDecorator {
  return applyDecorators(
    IsDisplayText(NODE_NAME_MAX_LENGTH),
    Matches(/^(?!\.{1,2}$)[^/\\]*$/, {
      message: '$property must not be "." or "..", or contain a slash',
    }),
  );
}
