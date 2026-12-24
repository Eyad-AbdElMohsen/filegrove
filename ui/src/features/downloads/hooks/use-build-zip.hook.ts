import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FilegroveApiError } from '../../../api/errors/filegrove-api.error.js';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { getData } from '../../../api/utilities/get-data.utility.js';
import { shouldRetry } from '../../../api/utilities/should-retry.utility.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import { useUnmountSignal } from '../../../common/hooks/use-unmount-signal.hook.js';
import { wait } from '../../../common/services/wait.service.js';
import {
  ZIP_CHECK_MILLISECONDS,
  ZIP_KEY,
} from '../constants/download.constant.js';

/**
 * Returns a function that puts items into a zip, and waits for its URL. It stops
 * when the drive goes away.
 */
export function useBuildZip(): (nodeIds: string[]) => Promise<string> {
  const { api } = useFilegrove();
  const queryClient = useQueryClient();
  const getSignal = useUnmountSignal();

  function check(downloadId: string): Promise<Schemas['DownloadResponseDto']> {
    // A query, because it tries again when the connection fails for a moment.
    return queryClient.query({
      queryKey: [...ZIP_KEY, downloadId],
      queryFn: async ({ signal }) =>
        getData(
          await api.GET('/v1/downloads/{downloadId}', {
            params: { path: { downloadId } },
            signal,
          }),
        ),
      gcTime: 0,
      retry: shouldRetry,
      staleTime: 0,
    });
  }

  async function waitUntilReady(
    zip: Schemas['DownloadResponseDto'],
    signal: AbortSignal,
  ): Promise<Schemas['DownloadResponseDto']> {
    if (zip.status !== 'pending') {
      return zip;
    }

    await wait(ZIP_CHECK_MILLISECONDS, signal);

    return waitUntilReady(await check(zip.id), signal);
  }

  const { mutateAsync } = useMutation({
    mutationKey: ZIP_KEY,
    mutationFn: async (nodeIds: string[]) => {
      const zip = await waitUntilReady(
        getData(await api.POST('/v1/downloads', { body: { nodeIds } })),
        getSignal(),
      );

      if (!zip.url) {
        throw new FilegroveApiError('ZIP_FAILED');
      }

      return zip.url;
    },
  });

  return mutateAsync;
}
