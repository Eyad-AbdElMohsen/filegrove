import { IsEnum } from 'class-validator';
import { PageQueryDto } from '../../../../common/dtos/page-query.dto.js';
import { NodeSection } from '../enums/node-section.enum.js';

export class SectionQueryDto extends PageQueryDto {
  @IsEnum(NodeSection)
  section: NodeSection;
}
