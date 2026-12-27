import { describe, expect, it } from 'vitest';
import { fakeNetwork } from '../../../test/utilities/fake-network.utility.js';
import { FilegroveClient } from './filegrove-client.service.js';

describe('AuditRetentionService', () => {
  const filegrove = new FilegroveClient({
    url: 'http://filegrove:3000',
    apiKey: 'secret',
  });
  const retention = { contentDays: 90, accessDays: null, deletionDays: null };

  it('reads the retention', async () => {
    fakeNetwork({
      'GET /v1/audit-retention': () => Response.json(retention),
    });

    expect(await filegrove.auditRetention.get()).toEqual(retention);
  });

  it('sends only the changes, and null to keep events forever', async () => {
    const requests = fakeNetwork({
      'PATCH /v1/audit-retention': () => Response.json(retention),
    });

    const changed = await filegrove.auditRetention.update({
      contentDays: 90,
      accessDays: null,
    });

    expect(changed).toEqual(retention);
    expect(requests.map(({ body }) => body)).toEqual([
      { contentDays: 90, accessDays: null },
    ]);
  });
});
