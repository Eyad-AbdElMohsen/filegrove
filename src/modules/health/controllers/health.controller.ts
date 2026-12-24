import { Controller, Get } from '@nestjs/common';
import {
  HealthCheck,
  HealthCheckService,
  TypeOrmHealthIndicator,
} from '@nestjs/terminus';
import type { HealthCheckResult } from '@nestjs/terminus';
import { PublicAccess } from '../../auth/decorators/public-access.decorator.js';

@Controller('health')
@PublicAccess()
export class HealthController {
  constructor(
    private readonly healthCheckService: HealthCheckService,
    private readonly databaseIndicator: TypeOrmHealthIndicator,
  ) {}

  /** Reports whether the service can reach its database. */
  @Get()
  @HealthCheck()
  check(): Promise<HealthCheckResult> {
    return this.healthCheckService.check([
      () => this.databaseIndicator.pingCheck('database'),
    ]);
  }
}
