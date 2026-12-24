import type { Locator, Page } from '@playwright/test';

/** The number that Chrome uses for copying. */
const COPY_OPERATION = 1;

/** Drops files or folders of this computer, which only Chrome can imitate. */
export async function dropLocalFiles(
  page: Page,
  files: string[],
  target: Locator,
  position?: { x: number; y: number },
): Promise<void> {
  await target.hover({ position });
  const box = await target.boundingBox();

  if (!box) {
    throw new Error('The target is not on the page');
  }

  const x = box.x + (position?.x ?? box.width / 2);
  const y = box.y + (position?.y ?? box.height / 2);
  const session = await page.context().newCDPSession(page);
  const data = { items: [], files, dragOperationsMask: COPY_OPERATION };

  await session.send('Input.dispatchDragEvent', {
    type: 'dragEnter',
    x,
    y,
    data,
  });
  await session.send('Input.dispatchDragEvent', {
    type: 'dragOver',
    x,
    y,
    data,
  });
  await session.send('Input.dispatchDragEvent', { type: 'drop', x, y, data });
}
