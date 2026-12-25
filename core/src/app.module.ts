import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { createDatabaseOptions } from './config/database/database.config.js';
import { EnvironmentConfig } from './config/environment/environment.config.js';
import { validateEnvironment } from './config/environment/validate-environment.utility.js';
import { createQueueOptions } from './config/queue/queue.config.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { FilesModule } from './modules/files/files.module.js';
import { HealthModule } from './modules/health/health.module.js';
import { SharedPageModule } from './modules/shared-page/shared-page.module.js';
import { UsersModule } from './modules/users/users.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnvironment }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<EnvironmentConfig, true>) =>
        createDatabaseOptions(config.get('DATABASE_URL', { infer: true })),
    }),
    BullModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<EnvironmentConfig, true>) =>
        createQueueOptions(config.get('DATABASE_URL', { infer: true })),
    }),
    AuthModule,
    UsersModule,
    FilesModule,
    HealthModule,
    SharedPageModule,
  ],
})
export class AppModule {}
