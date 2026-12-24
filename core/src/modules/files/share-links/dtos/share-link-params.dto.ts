import { IsId } from '../../../../common/decorators/is-id.decorator.js';

export class ShareLinkParamsDto {
  @IsId()
  shareLinkId: string;
}
