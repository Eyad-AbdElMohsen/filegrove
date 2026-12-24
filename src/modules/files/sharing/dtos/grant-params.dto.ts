import { IsId } from '../../../../common/decorators/is-id.decorator.js';
import { UserParamsDto } from '../../../users/dtos/user-params.dto.js';

export class GrantParamsDto extends UserParamsDto {
  @IsId()
  nodeId: string;
}
