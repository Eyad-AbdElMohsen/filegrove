import { IsNodeName } from '../decorators/is-node-name.decorator.js';

export class RenameNodeDto {
  @IsNodeName()
  name: string;
}
