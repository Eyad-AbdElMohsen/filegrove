import { expect, it } from 'vitest';
import { createRequestId } from './create-request-id.service.js';

it('creates a random UUID, also where the browser has no function for it', () => {
  const ids = Array.from({ length: 100 }, createRequestId);

  expect(new Set(ids).size).toBe(100);
  for (const id of ids) {
    expect(id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
    );
  }
});
