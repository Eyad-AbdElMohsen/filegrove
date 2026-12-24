import { IsIn } from 'class-validator';
import { NodeRole } from '../../permissions/enums/node-role.enum.js';

export class SetLinkAccessDto {
  /** What anyone with the link may do. Null turns the link off. */
  @IsIn([NodeRole.Viewer, NodeRole.Editor, null])
  role: NodeRole.Viewer | NodeRole.Editor | null;
}
