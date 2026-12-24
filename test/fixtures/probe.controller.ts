import { Body, Controller, Get, Post } from '@nestjs/common';
import { ProbeDto } from './probe.dto.js';

/** Triggers the shared validation and error handling. */
@Controller('probe')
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
