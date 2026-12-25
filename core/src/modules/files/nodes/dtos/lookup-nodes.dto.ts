import { IsIdList } from '../../../../common/decorators/is-id-list.decorator.js';
import { MAX_ITEMS_PER_REQUEST } from '../../../../common/constants/request-limits.constant.js';

export class LookupNodesDto {
  @IsIdList(MAX_ITEMS_PER_REQUEST)
  nodeIds: string[];
}
