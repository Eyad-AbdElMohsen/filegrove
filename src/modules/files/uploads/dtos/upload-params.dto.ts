import { IsId } from '../../../../common/decorators/is-id.decorator.js';

export class UploadParamsDto {
  @IsId()
  uploadId: string;
}
