import { IsIdList } from '../../../../common/decorators/is-id-list.decorator.js';
import { MAX_NODES_PER_REQUEST } from '../../data/constants/node-limits.constant.js';

export class CreateDownloadDto {
  /** Files and folders. */
  @IsIdList(MAX_NODES_PER_REQUEST)
  nodeIds: string[];
}
