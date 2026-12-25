import { DriveClient } from '@filegrove/sdk';
import type { NodeView } from '@filegrove/sdk';

const drive = new DriveClient();

export async function list(): Promise<NodeView[]> {
  return (await drive.nodes.list()).items;
}
