import type { Page } from '../types/page.type.js';

/** Loads a page only when the items before it are used up. */
export async function* iteratePages<Item>(
  loadPage: (cursor?: string) => Promise<Page<Item>>,
): AsyncGenerator<Item, void, undefined> {
  let cursor: string | null | undefined;

  do {
    // eslint-disable-next-line no-await-in-loop -- each page names the next one
    const page: Page<Item> = await loadPage(cursor ?? undefined);
    yield* page.items;
    cursor = page.nextCursor;
  } while (cursor !== null);
}
