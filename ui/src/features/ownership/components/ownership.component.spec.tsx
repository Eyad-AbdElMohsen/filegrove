import { render, screen, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { delay, http, HttpResponse } from 'msw';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createErrorResponse } from '../../../../test/mocks/create-error-response.js';
import {
  createFile,
  createFolder,
} from '../../../../test/mocks/create-node.js';
import { API_URL, mockCore } from '../../../../test/mocks/mock-core.js';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { Filegrove } from '../../../filegrove.component.js';
import type { FilegroveProps } from '../../../types/filegrove-props.type.js';

const OFFERS_URL = `${API_URL}/v1/ownership-invitations`;

const MONA = { externalId: 'mona', name: 'Mona' };
const ALI = { externalId: 'ali', name: 'Ali', details: 'ali@app.test' };

function createOffer(
  direction: 'received' | 'sent',
): Schemas['InvitationResponseDto'] {
  return {
    id: 'offer',
    node: createFile({ id: 'plan', name: 'plan.pdf' }),
    from: direction === 'sent' ? MONA : ALI,
    to: direction === 'sent' ? ALI : MONA,
    createdAt: '2026-01-05T10:00:00.000Z',
  };
}

/** The offers that wait for an answer, by direction. */
let offers: Record<string, Schemas['InvitationResponseDto'][]> = {};

/** What was sent to core. */
let changes: unknown[] = [];

function renderDrive(props: Partial<FilegroveProps> = {}): void {
  render(
    <Filegrove
      apiUrl={API_URL}
      getToken={() => Promise.resolve('token')}
      searchUsers={() => Promise.resolve([MONA, ALI])}
      {...props}
    />,
  );
}

async function openOfferDialog(name: string): Promise<HTMLElement> {
  await userEvent.click(
    await screen.findByRole('button', { name: `Actions for ${name}` }),
  );
  await userEvent.click(
    await screen.findByRole('menuitem', { name: 'Change owner' }),
  );

  return screen.findByRole('dialog');
}

async function pickAli(dialog: HTMLElement): Promise<void> {
  await userEvent.type(within(dialog).getByRole('combobox'), 'a');
  await userEvent.click(await screen.findByRole('option', { name: 'Ali' }));
}

describe('Ownership', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  beforeEach(() => {
    offers = { received: [], sent: [] };
    changes = [];
    mockCore.use(
      http.get(`${API_URL}/v1/nodes`, () =>
        HttpResponse.json({
          items: [
            createFolder({ id: 'work', name: 'Work' }),
            createFile({ id: 'plan', name: 'plan.pdf' }),
          ],
          nextCursor: null,
        }),
      ),
      http.get(OFFERS_URL, ({ request }) => {
        const direction = new URL(request.url).searchParams.get('direction');

        return HttpResponse.json({
          items: offers[direction ?? ''],
          nextCursor: null,
        });
      }),
      http.post(OFFERS_URL, async ({ request }) => {
        changes.push(await request.json());
        const offer = createOffer('sent');
        offers.sent = [offer];

        return HttpResponse.json(offer, { status: 201 });
      }),
      http.post(`${OFFERS_URL}/offer/:answer`, ({ params }) => {
        changes.push(params.answer);
        offers = { received: [], sent: [] };

        return params.answer === 'accept'
          ? HttpResponse.json({ id: 'plan' })
          : new HttpResponse(null, { status: 204 });
      }),
    );
  });

  it('offers an item only after the user has picked someone', async () => {
    renderDrive();
    const dialog = await openOfferDialog('plan.pdf');
    const send = within(dialog).getByRole('button', { name: 'Send offer' });
    expect(send).toBeDisabled();

    await pickAli(dialog);
    expect(within(dialog).getByText('ali@app.test')).toBeVisible();
    expect(changes).toEqual([]);
    await userEvent.click(send);

    expect(
      await screen.findByRole('region', { name: 'Your offers' }),
    ).toHaveTextContent('plan.pdf');
    expect(dialog).not.toBeInTheDocument();
    expect(changes).toEqual([{ externalId: 'ali', nodeId: 'plan' }]);
  });

  it('keeps the person while the offer is on its way', async () => {
    let answer = (): void => undefined;
    mockCore.use(
      http.post(OFFERS_URL, async () => {
        await new Promise<void>((resolve) => {
          answer = resolve;
        });

        return createErrorResponse(403, 'USER_SUSPENDED');
      }),
    );
    renderDrive();
    const dialog = await openOfferDialog('plan.pdf');
    await pickAli(dialog);
    await userEvent.click(
      within(dialog).getByRole('button', { name: 'Send offer' }),
    );
    const chooseSomeoneElse = within(dialog).getByRole('button', {
      name: 'Choose someone else',
    });

    await userEvent.click(chooseSomeoneElse);
    expect(within(dialog).getByText('ali@app.test')).toBeVisible();
    answer();
    expect(await within(dialog).findByRole('alert')).toHaveTextContent(
      'This account is suspended',
    );

    await userEvent.click(chooseSomeoneElse);
    expect(within(dialog).getByRole('combobox')).toBeVisible();
  });

  it('tells that items inside a folder keep their owner', async () => {
    renderDrive();

    const dialog = await openOfferDialog('Work');

    expect(within(dialog).getByText(/keep their owner/)).toBeVisible();
  });

  it('explains that an item is already offered', async () => {
    mockCore.use(
      http.post(OFFERS_URL, () =>
        createErrorResponse(409, 'INVITATION_PENDING'),
      ),
    );
    renderDrive();
    const dialog = await openOfferDialog('plan.pdf');
    await pickAli(dialog);

    await userEvent.click(
      within(dialog).getByRole('button', { name: 'Send offer' }),
    );

    expect(await within(dialog).findByRole('alert')).toHaveTextContent(
      'already offered',
    );
  });

  it('cannot offer without a way to find people', async () => {
    renderDrive({ searchUsers: undefined });

    await userEvent.click(
      await screen.findByRole('button', { name: 'Actions for plan.pdf' }),
    );

    expect(
      await screen.findByRole('menuitem', { name: 'Share' }),
    ).toBeVisible();
    expect(
      screen.queryByRole('menuitem', { name: 'Change owner' }),
    ).not.toBeInTheDocument();
  });

  it.each([
    ['received', 'Offered to you', 'Accept', 'accept'],
    ['received', 'Offered to you', 'Decline', 'decline'],
    ['sent', 'Your offers', 'Take back', 'cancel'],
  ] as const)(
    'answers an offer: %s, %s, %s',
    async (direction, title, label, answer) => {
      offers[direction] = [createOffer(direction)];
      const onChange = vi.fn();
      renderDrive({
        onChange,
        location: {
          section: direction === 'sent' ? 'myFiles' : 'sharedWithMe',
        },
      });
      const region = await screen.findByRole('region', { name: title });
      expect(region).toHaveTextContent('Ali');

      await userEvent.click(
        within(region).getByRole('button', { name: `${label}: plan.pdf` }),
      );

      if (answer === 'accept') {
        expect(changes).toEqual([]);
        await userEvent.click(
          within(await screen.findByRole('dialog')).getByRole('button', {
            name: 'Accept',
          }),
        );
      }

      await expect
        .poll(() => screen.queryByRole('region', { name: title }))
        .not.toBeInTheDocument();
      expect(changes).toEqual([answer]);
      // Only a new owner is a change of the item.
      expect(onChange.mock.calls).toEqual(
        answer === 'accept'
          ? [[{ action: 'takeOver', nodeIds: ['plan'] }]]
          : [],
      );
    },
  );

  it('keeps an offer that needs more space than there is', async () => {
    offers.received = [createOffer('received')];
    mockCore.use(
      http.post(`${OFFERS_URL}/offer/accept`, () =>
        createErrorResponse(409, 'QUOTA_EXCEEDED'),
      ),
    );
    renderDrive({ location: { section: 'sharedWithMe' } });

    await userEvent.click(
      await screen.findByRole('button', { name: 'Accept: plan.pdf' }),
    );
    await userEvent.click(
      await screen.findByRole('button', { name: 'Accept' }),
    );

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'not enough space',
    );
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(
      await screen.findByRole('button', { name: 'Decline: plan.pdf' }),
    ).toBeVisible();
  });

  it('shows no offers when a refresh fails and there were none', async () => {
    const onSentOffersFail = vi.fn();
    renderDrive();
    await screen.findByRole('row', { name: 'plan.pdf' });
    mockCore.use(
      http.get(OFFERS_URL, ({ request }) => {
        if (request.url.includes('direction=sent')) {
          onSentOffersFail();
        }

        return createErrorResponse(400, 'BAD_REQUEST');
      }),
    );

    // Comes back to the page after a minute, when the data is old.
    vi.setSystemTime(Date.now() + 60_000);
    window.dispatchEvent(new Event('visibilitychange'));

    await expect.poll(() => onSentOffersFail).toHaveBeenCalled();
    // Nothing on the page tells that the answer has arrived.
    await delay(100);
    expect(
      screen.queryByRole('region', { name: 'Your offers' }),
    ).not.toBeInTheDocument();
  });

  it('says when the offers cannot be loaded', async () => {
    mockCore.use(
      http.get(OFFERS_URL, () => createErrorResponse(400, 'BAD_REQUEST')),
    );
    renderDrive();

    const region = await screen.findByRole('region', { name: 'Your offers' });

    expect(within(region).getByRole('alert')).toBeVisible();
    expect(region).not.toHaveTextContent('You stay the owner');
  });

  it('marks the section where an offer waits', async () => {
    offers.received = [createOffer('received')];
    renderDrive();

    expect(
      await screen.findByRole('button', {
        name: /^Shared with me ?Offered to you$/,
      }),
    ).toBeVisible();
  });
});
