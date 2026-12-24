import { skipToken, useQuery } from '@tanstack/react-query';
import type { UseQueryResult } from '@tanstack/react-query';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { getData } from '../../../api/utilities/get-data.utility.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import { useRefreshRecent } from '../../drive/hooks/use-refresh-recent.hook.js';

/** Loads a signed URL that shows a file. It is gone with the preview. */
export function usePreviewUrl(
  { fileId, id }: Schemas['NodeViewResponseDto'],
  canPreview: boolean,
): UseQueryResult<string> {
  const { api } = useFilegrove();
  const refreshRecent = useRefreshRecent();

  return useQuery({
    queryKey: ['preview-url', id, fileId],
    queryFn: canPreview
      ? async ({ signal }) => {
          const { url } = getData(
            await api.GET('/v1/nodes/{nodeId}/download', {
              params: {
                path: { nodeId: id },
                query: { disposition: 'inline' },
              },
              signal,
            }),
          );
          refreshRecent();

          return url;
        }
      : skipToken,
    gcTime: 0,
    // A new URL would start a video from the beginning.
    staleTime: Infinity,
  });
}
