import { useDrive } from '../../../shared/hooks/use-drive.js';
import { useRefreshRecent } from '../../items/index.js';
import type { GetPreviewUrl } from '../types.js';

/** For files that the user can open. Visitors have another way. */
export function useUserPreviewUrl(): GetPreviewUrl {
  const drive = useDrive();
  const refreshRecent = useRefreshRecent();

  return async (fileId, signal) => {
    const { url } = await drive.files.getUrl(fileId, {
      disposition: 'inline',
      signal,
    });

    refreshRecent();

    return url;
  };
}
