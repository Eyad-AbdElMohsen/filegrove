import type { S3ClientConfig } from '@aws-sdk/client-s3';
import type { ConfigService } from '@nestjs/config';
import type { EnvironmentConfig } from '../environment/environment.config.js';

const CONNECTION_TIMEOUT_MILLISECONDS = 5_000;
const REQUEST_TIMEOUT_MILLISECONDS = 60_000;

/** Ends a transfer that stands still. */
const SOCKET_TIMEOUT_MILLISECONDS = 120_000;

export function createStorageClientOptions(
  config: ConfigService<EnvironmentConfig, true>,
  endpoint: string | undefined,
): S3ClientConfig {
  const accessKeyId = config.get('STORAGE_ACCESS_KEY_ID', { infer: true });
  const secretAccessKey = config.get('STORAGE_SECRET_ACCESS_KEY', {
    infer: true,
  });

  return {
    region: config.get('STORAGE_REGION', { infer: true }),
    // Without keys the SDK finds its own, such as the IAM role of the server.
    ...(accessKeyId &&
      secretAccessKey && { credentials: { accessKeyId, secretAccessKey } }),
    // Other servers rarely have a host name for each bucket.
    ...(endpoint && { endpoint, forcePathStyle: true }),
    // Otherwise signed URLs carry the checksum of an empty body.
    requestChecksumCalculation: 'WHEN_REQUIRED',
    responseChecksumValidation: 'WHEN_REQUIRED',
    requestHandler: {
      connectionTimeout: CONNECTION_TIMEOUT_MILLISECONDS,
      requestTimeout: REQUEST_TIMEOUT_MILLISECONDS,
      throwOnRequestTimeout: true,
      socketTimeout: SOCKET_TIMEOUT_MILLISECONDS,
    },
  };
}
