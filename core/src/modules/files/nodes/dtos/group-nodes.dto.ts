import { IsIdList } from '../../../../common/decorators/is-id-list.decorator.js';
import { MAX_NODES_PER_REQUEST } from '../../data/constants/node-limits.constant.js';
import { IsNodeName } from '../decorators/is-node-name.decorator.js';

export class GroupNodesDto {
  /** The name of the new folder. */
  @IsNodeName()
  name: string;

  /** Items from one folder. */
  @IsIdList(MAX_NODES_PER_REQUEST)
  nodeIds: string[];
}
