import { http, HttpResponse } from 'msw';
import type { Schemas } from '../../src/api/types/api-client.type.js';
import { createFile } from './create-node.js';
import { API_URL, mockCore } from './mock-core.js';
import type { SharingCore } from './sharing-core.type.js';

export const PLAN_URL = `${API_URL}/v1/nodes/plan`;

export const SHARE_LINK: Schemas['ShareLinkResponseDto'] = {
  id: 'link',
  nodeId: 'plan',
  creatorId: 'user-mona',
  token: 'id.secret',
  hasPassword: true,
  expiresAt: null,
  allowDownload: false,
  isActive: true,
  createdAt: '2026-01-05T10:00:00.000Z',
};

/** Answers for a file `plan.pdf` in the folder `Work`, which Mona owns. */
export function mockSharing(): SharingCore {
  const plan = createFile({ id: 'plan', name: 'plan.pdf', parentId: 'work' });
  const core: SharingCore = {
    changes: [],
    linkAccess: { role: null, effectiveRole: null, sourceNodeId: null },
    links: [],
    members: [
      { externalId: 'mona', name: 'Mona', role: 'owner', sourceNodeId: 'plan' },
    ],
  };
  mockCore.use(
    http.get(`${API_URL}/v1/nodes`, () =>
      HttpResponse.json({ items: [plan], nextCursor: null }),
    ),
    http.get(PLAN_URL, () =>
      HttpResponse.json({
        ...plan,
        ancestors: [{ id: 'work', name: 'Work' }],
      }),
    ),
    http.get(`${PLAN_URL}/grants`, () =>
      HttpResponse.json({ items: core.members, nextCursor: null }),
    ),
    http.get(`${PLAN_URL}/link-access`, () =>
      HttpResponse.json(core.linkAccess),
    ),
    http.get(`${PLAN_URL}/share-links`, () =>
      HttpResponse.json({ items: core.links, nextCursor: null }),
    ),
    http.put(`${PLAN_URL}/grants/:id`, async ({ params, request }) => {
      await record(core, request);
      core.members.push({
        externalId: String(params.id),
        name: 'Ali',
        role: 'editor',
        sourceNodeId: 'plan',
      });

      return HttpResponse.json({ role: 'editor', sourceNodeId: 'plan' });
    }),
    http.delete(`${PLAN_URL}/grants/:id`, async ({ params, request }) => {
      await record(core, request);
      core.members = core.members.filter(
        ({ externalId }) => externalId !== params.id,
      );

      return HttpResponse.json({ role: null, sourceNodeId: null });
    }),
    http.put(`${PLAN_URL}/link-access`, async ({ request }) => {
      await record(core, request);
      core.linkAccess = {
        role: 'viewer',
        effectiveRole: 'viewer',
        sourceNodeId: 'plan',
      };

      return HttpResponse.json(core.linkAccess);
    }),
    http.post(`${PLAN_URL}/share-links`, async ({ request }) => {
      await record(core, request);
      core.links = [SHARE_LINK];

      return HttpResponse.json(SHARE_LINK, { status: 201 });
    }),
    http.patch(`${API_URL}/v1/share-links/link`, async ({ request }) => {
      await record(core, request);

      return HttpResponse.json(SHARE_LINK);
    }),
    http.delete(`${API_URL}/v1/share-links/link`, async ({ request }) => {
      await record(core, request);
      core.links = [];

      return new HttpResponse(null, { status: 204 });
    }),
  );

  return core;
}

async function record(core: SharingCore, request: Request): Promise<void> {
  const path = new URL(request.url).pathname.replace(
    /^\/v1\/(nodes\/plan\/)?/,
    '',
  );
  core.changes.push(`${request.method} ${path} ${await request.text()}`.trim());
}
