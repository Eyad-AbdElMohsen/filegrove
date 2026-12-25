import type { DriveClient } from '@filegrove/sdk';

/** Puts a small file in a folder without a browser, and returns its id. */
export async function uploadFile(
  drive: DriveClient,
  {
    content,
    mimeType,
    name,
  }: { content: string | Buffer; mimeType: string; name: string },
  parentId?: string,
): Promise<string> {
  const { id } = await drive.files.upload(
    new Blob([new Uint8Array(Buffer.from(content))]),
    { mimeType, name, parentId },
  );

  return id;
}
