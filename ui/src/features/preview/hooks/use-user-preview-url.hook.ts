import { getData } from '../../../api/utilities/get-data.utility.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import { useRefreshRecent } from '../../drive/hooks/use-refresh-recent.hook.js';
import type { GetPreviewUrl } from '../types/get-preview-url.type.js';

/** For files that the user can open. Visitors have another way. */
export function useUserPreviewUrl(): GetPreviewUrl {
  const { api } = useFilegrove();
  const refreshRecent = useRefreshRecent();

  return async (fileId, signal) => {
    const { url } = getData(
      await api.GET('/v1/nodes/{nodeId}/download', {
        params: {
          path: { nodeId: fileId },
          query: { disposition: 'inline' },
        },
        signal,
      }),
    );
    refreshRecent();

    return url;
  };
}
