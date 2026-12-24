import { PageQueryDto } from '../../../../common/dtos/page-query.dto.js';
import { IsDisplayText } from '../../../../common/decorators/is-display-text.decorator.js';
import { NODE_NAME_MAX_LENGTH } from '../../data/constants/node-limits.constant.js';

export class SearchQueryDto extends PageQueryDto {
  /** Any part of the name. Upper and lower case are the same. */
  @IsDisplayText(NODE_NAME_MAX_LENGTH)
  name: string;
}
