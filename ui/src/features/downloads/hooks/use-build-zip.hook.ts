import { useMutation } from '@tanstack/react-query';
import { useUnmountSignal } from '../../../common/hooks/use-unmount-signal.hook.js';
import { useDrive } from '../../../connection/hooks/use-drive.hook.js';
import { ZIP_KEY } from '../constants/download.constant.js';

/**
 * Returns a function that puts items into a zip, and waits for its URL. It stops
 * when the drive goes away.
 */
export function useBuildZip(): (nodeIds: string[]) => Promise<string> {
  const drive = useDrive();
  const getSignal = useUnmountSignal();

  const { mutateAsync } = useMutation({
    mutationKey: ZIP_KEY,
    mutationFn: async (nodeIds: string[]) => {
      const { url } = await drive.files.getZipUrl(nodeIds, {
        signal: getSignal(),
      });

      return url;
    },
  });

  return mutateAsync;
}
