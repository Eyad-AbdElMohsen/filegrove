import { render, screen, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createErrorResponse } from '../../../../test/mocks/create-error-response.js';
import { API_URL, mockCore } from '../../../../test/mocks/mock-core.js';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { saveUrl } from '../../../common/services/save-url.service.js';
import { FilegroveShared } from '../../../filegrove-shared.component.js';
import type { FilegroveSharedProps } from '../../../types/filegrove-shared-props.type.js';

vi.mock('../../../common/services/save-url.service.js');

const ROOT_ID = '0198c0de-0000-7000-8000-000000000001';
const TOKEN = `${ROOT_ID}.${'a'.repeat(43)}`;
const VISIT_URL = `${API_URL}/v1/public/share-links`;
const NODE_URL = `${API_URL}/v1/public/nodes/:nodeId`;

const WORK: Schemas['PublicNodeResponseDto'] = {
  id: ROOT_ID,
  type: 'folder',
  name: 'Work',
  sizeBytes: null,
  mimeType: null,
  updatedAt: '2026-01-05T10:00:00.000Z',
};
const PLANS = { ...WORK, id: 'plans', name: 'Plans' };
const SEA: Schemas['PublicNodeResponseDto'] = {
  ...WORK,
  id: 'sea',
  type: 'file',
  name: 'sea.png',
  sizeBytes: 2048,
  mimeType: 'image/png',
};

/** The visitor token and address of each request for something inside. */
let requests: string[] = [];

function recordRequest(request: Request): void {
  const { pathname, search } = new URL(request.url);
  const token = request.headers.get('Authorization') ?? 'nobody';
  requests.push(`${token} ${pathname.split('/').slice(-2).join('/')}${search}`);
}

function openPage(
  hash: string,
  props: Partial<FilegroveSharedProps> = {},
): void {
  window.location.hash = hash;
  render(<FilegroveShared apiUrl={API_URL} {...props} />);
}

/** Lets visitors in with the password `secret`, and numbers the visits. */
function mockVisits({ allowDownload = true, node = WORK } = {}): string[] {
  const passwords: string[] = [];
  mockCore.use(
    http.post(`${VISIT_URL}/open`, async ({ request }) => {
      const { password } =
        (await request.json()) as Schemas['OpenShareLinkDto'];

      if (password === undefined) {
        return createErrorResponse(401, 'PASSWORD_REQUIRED');
      }

      passwords.push(password);

      return password === 'secret'
        ? HttpResponse.json({
            visitorToken: `visit-${String(passwords.length)}`,
            expiresInSeconds: 3600,
            allowDownload,
            node,
          })
        : createErrorResponse(401, 'WRONG_PASSWORD');
    }),
  );

  return passwords;
}

async function enterPassword(password: string): Promise<void> {
  const field = await screen.findByLabelText('Password');
  await userEvent.clear(field);
  await userEvent.type(field, `${password}{Enter}`);
}

describe('FilegroveShared', () => {
  beforeEach(() => {
    requests = [];
    const listFolder = ({ request }: { request: Request }): Response => {
      recordRequest(request);

      return HttpResponse.json({
        items: request.url.includes('plans') ? [] : [PLANS, SEA],
        nextCursor: null,
      });
    };
    const getFileUrl = ({ request }: { request: Request }): Response => {
      recordRequest(request);

      return HttpResponse.json({
        url: 'https://storage.test/sea',
        expiresAt: '2026-01-05T11:00:00.000Z',
      });
    };
    mockCore.use(
      http.get(NODE_URL, () => HttpResponse.json(WORK)),
      http.get(`${NODE_URL}/children`, listFolder),
      http.get(`${NODE_URL}/download`, getFileUrl),
      http.get(`${VISIT_URL}/nodes/:nodeId/children`, listFolder),
      http.get(`${VISIT_URL}/nodes/:nodeId/download`, getFileUrl),
    );
  });

  afterEach(() => {
    window.location.hash = '';
  });

  it('shows a folder that anyone with the link can open', async () => {
    openPage(`#node=${ROOT_ID}`);

    await userEvent.click(await screen.findByRole('button', { name: /Plans/ }));
    expect(await screen.findByText('This folder is empty.')).toBeVisible();
    expect(screen.getByRole('heading', { name: 'Plans' })).toHaveFocus();

    await userEvent.click(screen.getByRole('button', { name: 'Work' }));
    await userEvent.click(
      await screen.findByRole('button', { name: 'Download sea.png' }),
    );

    await expect
      .poll(() => vi.mocked(saveUrl).mock.calls)
      .toEqual([['https://storage.test/sea']]);
    expect(requests).toEqual([
      `nobody ${ROOT_ID}/children`,
      'nobody plans/children',
      `nobody ${ROOT_ID}/children`,
      'nobody sea/download?disposition=attachment',
    ]);
  });

  it('asks for the password until it is right', async () => {
    const passwords = mockVisits();
    openPage(`#share=${TOKEN}`);

    await enterPassword('guess');
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'The password is wrong.',
    );
    await enterPassword('secret');

    expect(
      await screen.findByRole('button', { name: /^sea.png/ }),
    ).toBeVisible();
    expect(passwords).toEqual(['guess', 'secret']);
    expect(requests).toEqual([`Bearer visit-2 ${ROOT_ID}/children`]);
  });

  it('only shows files when the link does not allow downloads', async () => {
    mockVisits({ allowDownload: false });
    openPage(`#share=${TOKEN}`);
    await enterPassword('secret');

    await userEvent.click(
      await screen.findByRole('button', { name: /^sea.png/ }),
    );

    const dialog = await screen.findByRole('dialog');
    expect(
      await within(dialog).findByRole('img', { name: 'sea.png' }),
    ).toHaveAttribute('src', 'https://storage.test/sea');
    expect(
      screen.queryByRole('button', { name: /Download/ }),
    ).not.toBeInTheDocument();
    expect(requests.at(-1)).toBe(
      'Bearer visit-1 sea/download?disposition=inline',
    );
  });

  it('starts another visit when the first one has ended', async () => {
    mockVisits();
    openPage(`#share=${TOKEN}`);
    await enterPassword('secret');
    await screen.findByRole('button', { name: /^sea.png/ });
    mockCore.use(
      http.get(
        `${VISIT_URL}/nodes/plans/children`,
        () => createErrorResponse(401, 'INVALID_VISITOR_TOKEN'),
        { once: true },
      ),
    );

    await userEvent.click(screen.getByRole('button', { name: /Plans/ }));

    expect(await screen.findByText('This folder is empty.')).toBeVisible();
    expect(requests.at(-1)).toBe('Bearer visit-2 plans/children');
  });

  it('asks again when the password has changed', async () => {
    mockVisits();
    openPage(`#share=${TOKEN}`);
    await enterPassword('secret');
    await screen.findByRole('button', { name: /^sea.png/ });
    mockCore.use(
      http.get(`${VISIT_URL}/nodes/plans/children`, () =>
        createErrorResponse(401, 'INVALID_VISITOR_TOKEN'),
      ),
      http.post(`${VISIT_URL}/open`, () =>
        createErrorResponse(401, 'WRONG_PASSWORD'),
      ),
    );

    await userEvent.click(screen.getByRole('button', { name: /Plans/ }));

    expect(await screen.findByLabelText('Password')).toBeVisible();
    expect(
      screen.queryByRole('button', { name: 'Work' }),
    ).not.toBeInTheDocument();
  });

  it('closes an open file when the link has stopped', async () => {
    openPage(`#node=${ROOT_ID}`);
    await userEvent.click(
      await screen.findByRole('button', { name: /^sea.png/ }),
    );
    await userEvent.click(await screen.findByRole('button', { name: 'Close' }));
    await userEvent.click(
      await screen.findByRole('button', { name: /^sea.png/ }),
    );
    await screen.findByRole('img', { name: 'sea.png' });
    mockCore.use(
      http.get(NODE_URL, () => createErrorResponse(404, 'NODE_NOT_FOUND')),
      http.get(`${NODE_URL}/download`, () =>
        createErrorResponse(404, 'NODE_NOT_FOUND'),
      ),
    );

    await userEvent.click(screen.getByRole('button', { name: 'Download' }));

    await expect
      .poll(() => screen.queryByRole('dialog'))
      .not.toBeInTheDocument();
    expect(await screen.findByRole('alert')).toHaveTextContent('no longer');
    expect(screen.queryByText('Work')).not.toBeInTheDocument();
  });

  it('never sends the token of a user', async () => {
    const getToken = vi.fn(() => Promise.resolve('token'));
    openPage(`#node=${ROOT_ID}`, { getToken } as object);

    await screen.findByRole('button', { name: /^sea.png/ });

    expect(getToken).not.toHaveBeenCalled();
    expect(requests).toEqual([`nobody ${ROOT_ID}/children`]);
  });

  it('shows one file at once', async () => {
    mockCore.use(http.get(NODE_URL, () => HttpResponse.json(SEA)));
    openPage(`#node=${ROOT_ID}`);

    expect(
      await screen.findByRole('heading', { name: 'sea.png' }),
    ).toBeVisible();
    expect(await screen.findByRole('img', { name: 'sea.png' })).toBeVisible();
  });

  it('explains links that do not work', async () => {
    mockCore.use(
      http.post(`${VISIT_URL}/open`, () =>
        createErrorResponse(404, 'SHARE_LINK_NOT_FOUND'),
      ),
    );
    openPage('#share=half-a-token');
    expect(screen.getByRole('alert')).toHaveTextContent('not complete');

    window.location.hash = `#share=${TOKEN}`;

    expect(
      await screen.findByText('This link does not work any more.'),
    ).toBeVisible();
  });

  it('leads people with an account to their drive', async () => {
    const onOpenFolder = vi.fn();
    openPage(`#node=${ROOT_ID}`, { onOpenFolder });

    await userEvent.click(
      await screen.findByRole('button', { name: 'Open in my files' }),
    );

    expect(onOpenFolder).toHaveBeenCalledExactlyOnceWith(ROOT_ID);
  });
});
