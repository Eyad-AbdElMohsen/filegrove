import type { VisitorClient } from '@filegrove/sdk';
import type { SharedItemReader } from '../types.js';
import { hasErrorCode } from '../utils/has-error-code.js';

type Visit = {
  /** Starts a new visit, and tells whether the link still works. */
  openAgain: () => Promise<boolean>;

  /** False for a share link, which can outlive what is inside of it. */
  opensOneItem: boolean;
  visitId: string;
};

/** Reads what is inside of an item, also when the visit ends meanwhile. */
export function createSharedItemReader(
  visitor: VisitorClient,
  { openAgain, opensOneItem, visitId }: Visit,
): SharedItemReader {
  /** The visit can end early, such as after a new password. */
  async function read<Result>(send: () => Promise<Result>): Promise<Result> {
    try {
      return await send();
    } catch (error) {
      const hasVisitEnded = hasErrorCode(error, 'INVALID_VISITOR_TOKEN');
      // An open item can be gone too. Then everything has to leave the screen.
      const isItemGone = opensOneItem && hasErrorCode(error, 'NODE_NOT_FOUND');

      if (!hasVisitEnded && !isItemGone) {
        throw error;
      }

      const isOpen = await openAgain();

      if (!hasVisitEnded || !isOpen) {
        throw error;
      }
    }

    return send();
  }

  return {
    visitId,
    getUrl: async (fileId, disposition, signal) => {
      const { url } = await read(() =>
        visitor.getUrl(fileId, { disposition, signal }),
      );

      return url;
    },
    listFolder: (folderId, cursor, signal) =>
      read(() => visitor.listFolder(folderId, { cursor, signal })),
  };
}
