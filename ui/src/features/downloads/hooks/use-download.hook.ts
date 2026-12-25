import type { NodeView } from '@filegrove/sdk';
import { useMutation } from '@tanstack/react-query';
import { useDrive } from '../../../connection/hooks/use-drive.hook.js';
import { useUnmountSignal } from '../../../common/hooks/use-unmount-signal.hook.js';
import { useRefreshRecent } from '../../drive/hooks/use-refresh-recent.hook.js';
import { saveUrl } from '../../../common/services/save-url.service.js';
import { useBuildZip } from './use-build-zip.hook.js';

/** Returns a function that saves one file as it is, and all else as a zip. */
export function useDownload(): (
  nodes: Pick<NodeView, 'id' | 'type'>[],
) => Promise<void> {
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
