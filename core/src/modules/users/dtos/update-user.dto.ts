import { PartialType } from '@nestjs/swagger';
import { SaveUserDto } from './save-user.dto.js';

/** What you leave out stays as it is. */
export class UpdateUserDto extends PartialType(SaveUserDto, {
  skipNullProperties: false,
}) {}
