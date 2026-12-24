import { IsInt } from 'class-validator';

export class ProbeItemDto {
  @IsInt()
  size: number;
}
