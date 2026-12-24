import { IsId } from '../../../../common/decorators/is-id.decorator.js';

export class DownloadParamsDto {
  @IsId()
  downloadId: string;
}
