import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsUrl, Max, Min } from 'class-validator';
import { NodeEnvironment } from './node-environment.enum.js';

export class EnvironmentConfig {
  @IsEnum(NodeEnvironment)
  NODE_ENV: NodeEnvironment = NodeEnvironment.Production;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(65535)
  PORT = 3000;

  @IsUrl({
    protocols: ['postgres', 'postgresql'],
    require_protocol: true,
    require_tld: false,
  })
  DATABASE_URL: string;
}
