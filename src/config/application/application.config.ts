import { ValidationPipe } from '@nestjs/common';
import type { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppExceptionFilter } from '../../common/filters/app-exception.filter.js';
import { createValidationException } from '../../common/utilities/create-validation-exception.utility.js';

/** Applies the HTTP setup shared by the running app and the e2e tests. */
export function configureApplication(app: INestApplication): void {
  app.setGlobalPrefix('v1');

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
    .build();

  SwaggerModule.setup('docs', app, () =>
    SwaggerModule.createDocument(app, openApiOptions),
  );
}
