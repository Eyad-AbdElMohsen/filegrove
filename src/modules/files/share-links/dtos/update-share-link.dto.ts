import { PartialType } from '@nestjs/swagger';
import { CreateShareLinkDto } from './create-share-link.dto.js';

/** Fields left out keep their value. Null removes the password or expiry. */
export class UpdateShareLinkDto extends PartialType(CreateShareLinkDto, {
  skipNullProperties: false,
}) {}
