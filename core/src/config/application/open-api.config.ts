import type { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import type { OpenAPIObject } from '@nestjs/swagger';
import { ErrorResponseDto } from '../../common/dtos/error-response.dto.js';
import { API_KEY_HEADER } from '../../modules/auth/constants/auth.constant.js';

export const API_PREFIX = 'v1';

export function createOpenApiDocument(app: INestApplication): OpenAPIObject {
  const options = new DocumentBuilder()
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

  return SwaggerModule.createDocument(app, options);
}
