import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

/** Writes files to a new folder of this computer, and returns its path. */
export async function createLocalFiles(
  contents: Record<string, string | Buffer>,
  emptyFolders: string[] = [],
): Promise<string> {
  const folder = await mkdtemp(path.join(tmpdir(), 'filegrove-'));

  await Promise.all(
    emptyFolders.map((name) =>
      mkdir(path.join(folder, name), { recursive: true }),
    ),
  );
  await Promise.all(
    Object.entries(contents).map(async ([name, content]) => {
      const filePath = path.join(folder, name);
      await mkdir(path.dirname(filePath), { recursive: true });
      await writeFile(filePath, content);
    }),
  );

  return folder;
}
