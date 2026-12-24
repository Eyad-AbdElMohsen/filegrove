import { IsId } from '../../../../common/decorators/is-id.decorator.js';

export class NodeParamsDto {
  @IsId()
  nodeId: string;
}
