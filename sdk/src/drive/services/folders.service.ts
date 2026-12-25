import type { Node } from '../../api/types/model.type.js';
import type { CallOptions } from '../../api/types/page.type.js';
import type { DriveContext } from '../types/drive-context.type.js';
import type { NewFolder } from '../types/new-folder.type.js';

export class FoldersService {
  constructor(private readonly context: DriveContext) {}

  /** Without `parentId`, it is at the top of the drive of the user. */
  async create(
    { name, parentId }: NewFolder,
    { signal }: CallOptions = {},
  ): Promise<Node> {
    const folder = await this.context.api.request('post', '/v1/folders', {
      body: { name, parentId },
      signal,
    });
    this.context.reportChange({ action: 'createFolder', nodeIds: [folder.id] });

    return folder;
  }
}
