import { useMutation } from '@tanstack/react-query';
import { useUnmountSignal } from '../../../shared/hooks/use-unmount-signal.js';
import { saveUrl } from '../../../shared/services/save-url.js';
import type { SharedItemReader } from '../types.js';

/** Returns a function that saves a shared file. */
export function useSharedDownload(
  reader: SharedItemReader,
): (fileId: string) => Promise<void> {
  const getSignal = useUnmountSignal();
  const { mutateAsync } = useMutation({
    mutationFn: async (fileId: string) => {
      const signal = getSignal();
      const url = await reader.getUrl(fileId, 'attachment', signal);

      signal.throwIfAborted();
      saveUrl(url);
    },
  });

  return mutateAsync;
}
