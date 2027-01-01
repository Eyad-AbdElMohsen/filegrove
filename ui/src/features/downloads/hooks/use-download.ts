import type { NodeView } from '@filegrove/sdk';
import { useMutation } from '@tanstack/react-query';
import { useDrive } from '../../../shared/hooks/use-drive.js';
import { useUnmountSignal } from '../../../shared/hooks/use-unmount-signal.js';
import { saveUrl } from '../../../shared/services/save-url.js';
import { useRefreshRecent } from '../../items/index.js';
import { useBuildZip } from './use-build-zip.js';

/** Fails when the files cannot be saved, or the drive goes away first. */
export type DownloadNodes = (
  nodes: Pick<NodeView, 'id' | 'type'>[],
) => Promise<void>;

/** Returns a function that saves one file as it is, and all else as a zip. */
export function useDownload(): DownloadNodes {
  const drive = useDrive();
  const buildZip = useBuildZip();
  const getSignal = useUnmountSignal();
  const refreshRecent = useRefreshRecent();

  const { mutateAsync: getFileUrl } = useMutation({
    mutationFn: async (nodeId: string) => {
      const { url } = await drive.files.getUrl(nodeId);

      return url;
    },
    onSuccess: refreshRecent,
  });

  return async (nodes) => {
    const signal = getSignal();
    const [firstNode] = nodes;
    const url =
      firstNode?.type === 'file' && nodes.length === 1
        ? await getFileUrl(firstNode.id)
        : await buildZip(nodes.map(({ id }) => id));

    // The next user must not get a file of the last one.
    signal.throwIfAborted();
    saveUrl(url);
  };
}
