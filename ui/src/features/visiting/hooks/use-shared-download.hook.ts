import { useMutation } from '@tanstack/react-query';
import { useUnmountSignal } from '../../../common/hooks/use-unmount-signal.hook.js';
import { saveUrl } from '../../../common/services/save-url.service.js';
import type { SharedItemReader } from '../types/shared-item-reader.type.js';

/** Returns a function that saves a shared file. */
export function useSharedDownload(
  reader: SharedItemReader,
): (fileId: string) => Promise<void> {
  const getSignal = useUnmountSignal();
  const { mutateAsync } = useMutation({
    mutationFn: async (fileId: string) => {
      const signal = getSignal();
      const url = await reader.getFileUrl(fileId, 'attachment', signal);

      signal.throwIfAborted();
      saveUrl(url);
    },
  });

  return mutateAsync;
}
