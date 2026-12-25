import type { ShareLinkChanges } from '@filegrove/sdk';
import type { UseMutationResult } from '@tanstack/react-query';
import { useNodeChange } from '../../drive/hooks/use-node-change.hook.js';

/** Creates a link, or changes the one with the id. */
export function useSaveShareLink(
  nodeId: string,
  shareLinkId: string | undefined,
): UseMutationResult<unknown, Error, ShareLinkChanges> {
  return useNodeChange((drive, changes: ShareLinkChanges) =>
    shareLinkId === undefined
      ? drive.links.create(nodeId, { allowDownload: true, ...changes })
      : drive.links.update(shareLinkId, changes),
  );
}
