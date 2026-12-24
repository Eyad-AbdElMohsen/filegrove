import { Body, Controller, Get, Post } from '@nestjs/common';
import { PublicAccess } from '../../src/modules/auth/decorators/public-access.decorator.js';
import { ProbeDto } from './probe.dto.js';

/** Triggers the shared validation and error handling. */
@Controller('probe')
@PublicAccess()
export class ProbeController {
  @Post()
  accept(@Body() probe: ProbeDto): ProbeDto {
    return probe;
  }

  @Get('failure')
  fail(): never {
    throw new Error('secret internal detail');
  }
}
