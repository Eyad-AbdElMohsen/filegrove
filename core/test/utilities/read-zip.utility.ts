import { text } from 'node:stream/consumers';
import { fromBufferPromise } from 'yauzl';

/** Returns the content of every file by its path. Folders end with a slash. */
export async function readZip(url: string): Promise<Record<string, string>> {
  const response = await fetch(url);
  const zip = await fromBufferPromise(
    Buffer.from(await response.arrayBuffer()),
  );
  const contents: Record<string, string> = {};

  for await (const entry of zip.eachEntry()) {
    contents[entry.fileName] = await text(
      await zip.openReadStreamPromise(entry),
    );
  }

  return contents;
}
