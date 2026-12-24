import type { FilesClient } from './files-client.utility.js';

/** Creates folders inside each other and returns the ends of the chain. */
export async function createFolderChain(
  client: FilesClient,
  length: number,
): Promise<{ topId: string; deepestId: string }> {
  const top = await client.createFolder('Level 1');
  let deepestId = top.id;

  for (let level = 2; level <= length; level += 1) {
    // Each folder needs the id of the one before it.
    // eslint-disable-next-line no-await-in-loop
    const folder = await client.createFolder(
      `Level ${level.toString()}`,
      deepestId,
    );
    deepestId = folder.id;
  }

  return { topId: top.id, deepestId };
}
