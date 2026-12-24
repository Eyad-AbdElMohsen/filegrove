import { useMutation } from '@tanstack/react-query';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { getData } from '../../../api/utilities/get-data.utility.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import { useUnmountSignal } from '../../../common/hooks/use-unmount-signal.hook.js';
import { useRefreshRecent } from '../../drive/hooks/use-refresh-recent.hook.js';
import { saveUrl } from '../../../common/services/save-url.service.js';
import { useBuildZip } from './use-build-zip.hook.js';

/** Returns a function that saves one file as it is, and all else as a zip. */
export function useDownload(): (
  nodes: Pick<Schemas['NodeViewResponseDto'], 'id' | 'type'>[],
) => Promise<void> {
  const { api } = useFilegrove();
  const buildZip = useBuildZip();
  const getSignal = useUnmountSignal();
  const refreshRecent = useRefreshRecent();

  const { mutateAsync: getFileUrl } = useMutation({
    mutationFn: async (nodeId: string) => {
      const { url } = getData(
        await api.GET('/v1/nodes/{nodeId}/download', {
          params: { path: { nodeId } },
        }),
      );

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
