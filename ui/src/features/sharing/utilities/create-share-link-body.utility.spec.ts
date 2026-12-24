import { describe, expect, it } from 'vitest';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { createShareLinkBody } from './create-share-link-body.utility.js';

const LINK: Schemas['ShareLinkResponseDto'] = {
  id: 'link',
  nodeId: 'plan',
  creatorId: 'user-mona',
  token: 'token',
  hasPassword: true,
  expiresAt: new Date('2026-03-10T12:30:00').toISOString(),
  allowDownload: true,
  isActive: true,
  createdAt: '2026-01-05T10:00:00.000Z',
};

describe('createShareLinkBody', () => {
  it('ends a new link with the last second of the day', () => {
    expect(
      createShareLinkBody(
        { allowDownload: true, lastDay: '2026-03-10', password: 'secret' },
        null,
      ),
    ).toEqual({
      allowDownload: true,
      expiresAt: new Date('2026-03-10T23:59:59').toISOString(),
      password: 'secret',
    });
  });

  it('creates a link without a password and an end', () => {
    expect(
      createShareLinkBody(
        { allowDownload: false, lastDay: null, password: null },
        null,
      ),
    ).toEqual({ allowDownload: false });
  });

  it('leaves out what the user did not change', () => {
    expect(
      createShareLinkBody(
        { allowDownload: false, lastDay: '2026-03-10', password: '' },
        LINK,
      ),
    ).toEqual({ allowDownload: false });
  });

  it('removes the password and the end', () => {
    expect(
      createShareLinkBody(
        { allowDownload: true, lastDay: null, password: null },
        LINK,
      ),
    ).toEqual({ expiresAt: null, password: null });
  });
});
