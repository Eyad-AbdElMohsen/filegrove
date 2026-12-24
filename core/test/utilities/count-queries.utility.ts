import pg from 'pg';
import { vi } from 'vitest';

/** Counts the statements sent to PostgreSQL while the action runs. */
export async function countQueries(
  action: () => PromiseLike<unknown>,
): Promise<number> {
  const query = vi.spyOn(pg.Client.prototype, 'query');

  try {
    await action();

    return query.mock.calls.length;
  } finally {
    query.mockRestore();
  }
}
