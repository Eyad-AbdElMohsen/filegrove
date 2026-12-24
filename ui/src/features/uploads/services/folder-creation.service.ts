import type { ApiClient } from '../../../api/types/api-client.type.js';
import { getData } from '../../../api/utilities/get-data.utility.js';
import type { FilegroveChange } from '../../../types/filegrove-change.type.js';

/** Creates the folders of one drop or choice, each when it is needed first. */
export class FolderCreationService {
  private readonly folderIds = new Map<string, Promise<string>>();

  constructor(
    private readonly api: ApiClient,
    /** Null is the top of the user's own drive. */
    private readonly topFolderId: string | null,
    private readonly onCreate: (change: FilegroveChange) => void,
  ) {}

  getFolderId(path: string[]): Promise<string | null> {
    if (path.length === 0) {
      return Promise.resolve(this.topFolderId);
    }

    const key = path.join('/');
    const knownId = this.folderIds.get(key);

    if (knownId) {
      return knownId;
    }

    const folderId = this.create(path);
    this.folderIds.set(key, folderId);
    folderId.catch(() => {
      // The next file that needs the folder tries again.
      this.folderIds.delete(key);
    });

    return folderId;
  }

  private async create(path: string[]): Promise<string> {
    const parentId = await this.getFolderId(path.slice(0, -1));
    const { id } = getData(
      await this.api.POST('/v1/folders', {
        body: { name: path.at(-1) ?? '', parentId },
      }),
    );

    this.onCreate({ action: 'createFolder', nodeIds: [id] });

    return id;
  }
}
