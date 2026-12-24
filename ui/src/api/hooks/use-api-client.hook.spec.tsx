import { renderHook } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { expect, it } from 'vitest';
import { createErrorResponse } from '../../../test/mocks/create-error-response.js';
import { API_URL, mockCore } from '../../../test/mocks/mock-core.js';
import { useApiClient } from './use-api-client.hook.js';

it('never sends a change of the last user as the next one', async () => {
  const tokens: (string | null)[] = [];
  let userName = 'mona';
  let refuse = (): void => undefined;
  mockCore.use(
    http.post(`${API_URL}/v1/folders`, async ({ request }) => {
      tokens.push(request.headers.get('Authorization'));
      await new Promise<void>((resolve) => {
        refuse = resolve;
      });

      return tokens.length === 1
        ? createErrorResponse(401, 'INVALID_USER_TOKEN')
        : HttpResponse.json({});
    }),
  );
  const { result, unmount } = renderHook(() =>
    useApiClient(API_URL, () => Promise.resolve(userName)),
  );
  const change = result.current.POST('/v1/folders', {
    body: { name: 'Plans', parentId: null },
  });
  await expect.poll(() => tokens).toEqual(['Bearer mona']);

  unmount();
  userName = 'ali';
  refuse();

  await expect(change).rejects.toMatchObject({ code: 'TOKEN_FAILED' });
  expect(tokens).toEqual(['Bearer mona']);
});
