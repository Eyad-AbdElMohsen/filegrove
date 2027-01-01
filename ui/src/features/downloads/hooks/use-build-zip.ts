import { useMutation } from '@tanstack/react-query';
import { useDrive } from '../../../shared/hooks/use-drive.js';
import { useUnmountSignal } from '../../../shared/hooks/use-unmount-signal.js';
import { ZIP_KEY } from '../constants.js';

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
