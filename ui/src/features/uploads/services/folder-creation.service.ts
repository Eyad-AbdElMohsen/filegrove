import type { DriveClient } from '@filegrove/sdk';

/** Creates the folders of one drop or choice, each when it is needed first. */
export class FolderCreationService {
  private readonly folderIds = new Map<string, Promise<string>>();

  constructor(
    private readonly drive: DriveClient,
    /** Null is the top of the user's own drive. */
    private readonly topFolderId: string | null,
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

  async createAll(paths: string[][]): Promise<void> {
    await Promise.all(paths.map((path) => this.getFolderId(path)));
  }

  private async create(path: string[]): Promise<string> {
    const { id } = await this.drive.folders.create({
      name: path.at(-1) ?? '',
      parentId: await this.getFolderId(path.slice(0, -1)),
    });

    return id;
  }
}
