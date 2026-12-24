import { IsIn } from 'class-validator';
import { NodeRole } from '../../permissions/enums/node-role.enum.js';

export class SetGrantDto {
  @IsIn([NodeRole.Viewer, NodeRole.Editor])
  role: NodeRole.Viewer | NodeRole.Editor;
}
