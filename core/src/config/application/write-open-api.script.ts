import { writeFile } from 'node:fs/promises';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../../app.module.js';
import { API_PREFIX, createOpenApiDocument } from './open-api.config.js';

const [, , filePath] = process.argv;

if (!filePath) {
  throw new Error('Say which file to write');
}

// A preview starts nothing, so this needs no database and no storage.
const app = await NestFactory.create(AppModule, {
  preview: true,
  logger: ['error'],
});
app.setGlobalPrefix(API_PREFIX);

await writeFile(filePath, JSON.stringify(createOpenApiDocument(app)));
