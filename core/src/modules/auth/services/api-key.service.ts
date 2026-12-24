import { createHash, timingSafeEqual } from 'node:crypto';
import { HttpStatus, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ErrorCode } from '../../../common/enums/error-code.enum.js';
import { AppException } from '../../../common/exceptions/app.exception.js';
import { EnvironmentConfig } from '../../../config/environment/environment.config.js';

@Injectable()
export class ApiKeyService {
  private readonly expectedDigest: Buffer;

  constructor(config: ConfigService<EnvironmentConfig, true>) {
    this.expectedDigest = this.digest(config.get('API_KEY', { infer: true }));
  }

  verify(apiKey: string | undefined): void {
    // Digests have equal lengths, so the comparison time reveals nothing.
    const isValid =
      apiKey !== undefined &&
      timingSafeEqual(this.digest(apiKey), this.expectedDigest);

    if (!isValid) {
      throw new AppException(
        HttpStatus.UNAUTHORIZED,
        ErrorCode.InvalidApiKey,
        'The API key is missing or not valid.',
      );
    }
  }

  private digest(value: string): Buffer {
    return createHash('sha256').update(value).digest();
  }
}
