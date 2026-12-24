import { ConsoleLogger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module.js';
import { configureApplication } from './config/application/application.config.js';
import { EnvironmentConfig } from './config/environment/environment.config.js';
import { NodeEnvironment } from './config/environment/node-environment.enum.js';

const app = await NestFactory.create<NestExpressApplication>(AppModule, {
  logger: new ConsoleLogger({
    json: process.env.NODE_ENV !== NodeEnvironment.Development,
  }),
});

configureApplication(app);

const config = app.get<ConfigService<EnvironmentConfig, true>>(ConfigService);

await app.listen(config.get('PORT', { infer: true }));
