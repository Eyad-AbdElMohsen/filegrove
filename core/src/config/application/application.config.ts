import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import type { NextFunction, Request, Response } from 'express';
import { KEEP_NO_COPY } from '../../common/constants/http-cache.constant.js';
import { ErrorResponseDto } from '../../common/dtos/error-response.dto.js';
import { AppExceptionFilter } from '../../common/filters/app-exception.filter.js';
import { createValidationException } from '../../common/utilities/create-validation-exception.utility.js';
import { API_KEY_HEADER } from '../../modules/auth/constants/auth.constant.js';
import { EnvironmentConfig } from '../environment/environment.config.js';

/** Applies the HTTP setup shared by the running app and the e2e tests. */
export function configureApplication(app: NestExpressApplication): void {
  const config = app.get<ConfigService<EnvironmentConfig, true>>(ConfigService);

  app.setGlobalPrefix('v1');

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

  const openApiOptions = new DocumentBuilder()
    .setTitle('Filegrove API')
    .setVersion('1')
    .addBearerAuth()
    .addApiKey(
      { type: 'apiKey', in: 'header', name: API_KEY_HEADER },
      API_KEY_HEADER,
    )
    .addGlobalResponse({
      status: 'default',
      description: 'Any error',
      type: ErrorResponseDto,
    })
    .build();

  SwaggerModule.setup('docs', app, () =>
    SwaggerModule.createDocument(app, openApiOptions),
  );
}
