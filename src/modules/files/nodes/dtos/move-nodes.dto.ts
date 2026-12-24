import { ValidateIf } from 'class-validator';
import { IsIdList } from '../../../../common/decorators/is-id-list.decorator.js';
import { IsId } from '../../../../common/decorators/is-id.decorator.js';
import { MAX_NODES_PER_REQUEST } from '../../data/constants/node-limits.constant.js';

export class MoveNodesDto {
  @IsIdList(MAX_NODES_PER_REQUEST)
  nodeIds: string[];

  /** The target folder. Null means the drive root. */
  @ValidateIf((input: MoveNodesDto) => input.destinationId !== null)
  @IsId()
  destinationId: string | null;
}
