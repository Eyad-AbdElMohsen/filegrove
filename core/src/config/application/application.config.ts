import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { SwaggerModule } from '@nestjs/swagger';
import type { NextFunction, Request, Response } from 'express';
import { KEEP_NO_COPY } from '../../common/constants/http-cache.constant.js';
import { AppExceptionFilter } from '../../common/filters/app-exception.filter.js';
import { createValidationException } from '../../common/utilities/create-validation-exception.utility.js';
import { EnvironmentConfig } from '../environment/environment.config.js';
import { API_PREFIX, createOpenApiDocument } from './open-api.config.js';

/** Applies the HTTP setup shared by the running app and the e2e tests. */
export function configureApplication(app: NestExpressApplication): void {
  const config = app.get<ConfigService<EnvironmentConfig, true>>(ConfigService);

  app.setGlobalPrefix(API_PREFIX, { exclude: ['shared', 'shared/:name'] });

  app.set('trust proxy', config.get('TRUSTED_PROXY_COUNT', { infer: true }));

  // Answers hold names of files and URLs that open them without a token.
  app.use((_request: Request, response: Response, next: NextFunction) => {
    response.setHeader('Cache-Control', KEEP_NO_COPY);
    next();
  });

  app.enableCors({ origin: config.get('ALLOWED_ORIGINS', { infer: true }) });

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
      exceptionFactory: createValidationException,
    }),
  );

  app.useGlobalFilters(new AppExceptionFilter());

  app.enableShutdownHooks();

  SwaggerModule.setup('docs', app, () => createOpenApiDocument(app));
}
