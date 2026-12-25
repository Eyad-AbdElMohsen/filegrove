import path from 'node:path';
import { Injectable, NotFoundException } from '@nestjs/common';
import type { Response } from 'express';
import { StorageProvider } from '../../storage/providers/storage.provider.js';
import {
  CHECK_FIRST,
  KEEP_FOREVER,
  SHARED_PAGE_FOLDER,
} from '../constants/shared-page.constant.js';

@Injectable()
export class SharedPageService {
  constructor(private readonly storage: StorageProvider) {}

  async sendPage(response: Response): Promise<void> {
    response.set({
      'Cache-Control': CHECK_FIRST,
      'Content-Security-Policy': await this.createSecurityPolicy(),
      'Referrer-Policy': 'no-referrer',
      'X-Content-Type-Options': 'nosniff',
    });

    await this.sendFile(response, SHARED_PAGE_FOLDER, 'index.html');
  }

  async sendAsset(response: Response, name: string): Promise<void> {
    response.set({
      'Cache-Control': KEEP_FOREVER,
      'X-Content-Type-Options': 'nosniff',
    });

    await this.sendFile(
      response,
      path.join(SHARED_PAGE_FOLDER, 'shared'),
      name,
    );
  }

  /** The page shows files of strangers, so it may load nothing else. */
  private async createSecurityPolicy(): Promise<string> {
    // The address in a signed URL is the one that browsers use.
    const { origin } = new URL(
      await this.storage.signDownload(
        'page',
        { contentType: 'text/html', contentDisposition: 'inline' },
        1,
      ),
    );

    return [
      "default-src 'none'",
      "script-src 'self'",
      "style-src 'self' 'unsafe-inline'",
      `connect-src 'self' ${origin}`,
      `img-src 'self' ${origin}`,
      `media-src ${origin}`,
      `frame-src ${origin}`,
      "base-uri 'none'",
      "form-action 'none'",
      "frame-ancestors 'none'",
    ].join('; ');
  }

  private sendFile(
    response: Response,
    root: string,
    name: string,
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      // Never leaves the folder, whatever the name is.
      response.sendFile(name, { root }, (error) => {
        // When the visitor left halfway, there is nobody to tell.
        if (!error || response.headersSent) {
          resolve();
        } else {
          response.removeHeader('Cache-Control');
          reject(new NotFoundException());
        }
      });
    });
  }
}
