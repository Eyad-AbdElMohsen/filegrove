import { PickType } from '@nestjs/swagger';
import { IsId } from '../../../../common/decorators/is-id.decorator.js';
import { StartUploadDto } from './start-upload.dto.js';

export class ReplaceContentDto extends PickType(StartUploadDto, [
  'sizeBytes',
  'mimeType',
  'requestId',
]) {
  /** The `contentId` you last saw, so you cannot overwrite a newer change. */
  @IsId()
  contentId: string;
}
