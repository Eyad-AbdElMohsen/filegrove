import { Module } from '@nestjs/common';
import { DataModule } from '../data/data.module.js';
import { PermissionsModule } from '../permissions/permissions.module.js';
import { StarsController } from './controllers/stars.controller.js';
import { StarsService } from './services/stars.service.js';

@Module({
  imports: [DataModule, PermissionsModule],
  controllers: [StarsController],
  providers: [StarsService],
  exports: [StarsService],
})
export class StarsModule {}
