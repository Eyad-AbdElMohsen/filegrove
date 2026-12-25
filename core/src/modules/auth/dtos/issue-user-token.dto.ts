import { PartialType, PickType } from '@nestjs/swagger';
import { SaveUserDto } from '../../users/dtos/save-user.dto.js';

/** With a name, the user is created or renamed first. */
export class IssueUserTokenDto extends PartialType(
  PickType(SaveUserDto, ['name']),
  { skipNullProperties: false },
) {}
