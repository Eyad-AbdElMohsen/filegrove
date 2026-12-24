import { IsOptional } from 'class-validator';
import { IsId } from '../../../../common/decorators/is-id.decorator.js';
import { IsNodeName } from '../decorators/is-node-name.decorator.js';

export class CreateFolderDto {
  @IsNodeName()
  name: string;

  /** Leave out to create the folder at the drive root. */
  @IsOptional()
  @IsId()
  parentId?: string | null;
}
