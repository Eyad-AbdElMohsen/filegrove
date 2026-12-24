import { createHmac, timingSafeEqual } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EnvironmentConfig } from '../../../../config/environment/environment.config.js';

/**
 * A token is the link id and its signature. Nothing secret is stored, so a
 * stolen database opens no link, and editors can still copy a link again.
 */
@Injectable()
export class ShareLinkTokensService {
  constructor(
    private readonly config: ConfigService<EnvironmentConfig, true>,
  ) {}

  create(shareLinkId: string): string {
    return `${shareLinkId}.${this.sign(shareLinkId).toString('base64url')}`;
  }

  /** Returns the link id, or null when the signature is wrong. */
  readShareLinkId(token: string): string | null {
    const [shareLinkId = '', signature = ''] = token.split('.');
    const expected = this.sign(shareLinkId);
    const actual = Buffer.from(signature, 'base64url');

    return actual.length === expected.length &&
      timingSafeEqual(actual, expected)
      ? shareLinkId
      : null;
  }

  private sign(shareLinkId: string): Buffer {
    return createHmac(
      'sha256',
      this.config.get('SHARE_LINK_SECRET', { infer: true }),
    )
      .update(`share-link:${shareLinkId}`)
      .digest();
  }
}
